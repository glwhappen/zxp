import { fail, field, requireUser, statement } from './core.js'
import { courseDetail, joinFromStage, readableStage, stageDetail } from './learning.js'
import { requireStageLearning } from './prerequisites.js'
import { historicalFile } from './submission-history.js'
import { inlineDeliverables } from '../client/tutorial.js'
import { choiceFormat, fileFormat } from '../client/inline-deliverables.js'

export const FILE_LIMIT = 10 * 1024 * 1024

async function allowSubmission(db, user, stageId, kind, courseId) {
  requireUser(user)
  const stage = await readableStage(db, user, stageId, courseId)
  await requireStageLearning(db, user, stageId, courseId)
  if (!stage.methods.includes(kind)) fail(409, '当前关卡未开启这种提交方式。')
}

export async function submitAnswer(db, user, stageId, answer, courseId, note = '') {
  await allowSubmission(db, user, stageId, 'answer', courseId)
  await statement(db, `
    INSERT INTO submissions (stage_id, user_id, kind, answer, course_id, note, updated_at)
    VALUES (?, ?, 'answer', ?, ?, ?, STRFTIME('%Y-%m-%dT%H:%M:%fZ', 'now'))
    ON CONFLICT (stage_id, user_id, kind) DO UPDATE
    SET answer = excluded.answer, course_id = excluded.course_id, note = excluded.note, updated_at = excluded.updated_at
  `, stageId, user.id, field(answer, '答案', 20_000), courseId || null, field(note, '提交备注', 500, false)).run()
  await joinFromStage(db, user, courseId, stageId)
  return stageDetail(db, user, stageId, courseId)
}

export function imageType(bytes, label = '截图') {
  const matches = (offset, signature) => signature.every((byte, index) => bytes[offset + index] === byte)
  if (matches(0, [137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png'
  if (matches(0, [255, 216, 255])) return 'image/jpeg'
  if (matches(0, [71, 73, 70, 56])) return 'image/gif'
  if (matches(0, [82, 73, 70, 70]) && matches(8, [87, 69, 66, 80])) return 'image/webp'
  fail(400, `${label}仅支持 PNG、JPEG、GIF 或 WebP 格式。`)
}

async function removeObject(bucket, key) {
  if (!key) return
  try { await bucket.delete(key) } catch (error) { console.error('R2 cleanup failed', error) }
}

async function allowedItem(db, user, stageId, itemKey, courseId) {
  requireUser(user)
  const stage = await readableStage(db, user, stageId, courseId)
  await requireStageLearning(db, user, stageId, courseId)
  if (courseId && (await courseDetail(db, user, courseId)).stages.find(item => item.id === stageId)?.locked) {
    fail(403, '请先完成前置关卡。')
  }
  const item = inlineDeliverables(stage.tutorial).find(item => item.key === itemKey)
  if (!item) fail(404, '正文中没有这一项交付物。')
  return item
}

function inlineValue(item, input) {
  if (item.format === 'confirm') {
    if (input !== 'done') fail(400, '请勾选确认后再提交。')
    return 'done'
  }
  if (choiceFormat(item.format)) {
    const choices = item.format === 'single' ? [input] : input
    if (!Array.isArray(choices) || !choices.length || new Set(choices).size !== choices.length
      || choices.some(option => !item.options.includes(option))) fail(400, '请选择交付物允许的选项。')
    return item.format === 'single' ? choices[0] : JSON.stringify(choices)
  }
  const value = field(input, '交付内容', item.format === 'short' ? 500 : item.format === 'link' ? 2000 : 20_000)
  if (item.format === 'short' && /[\r\n]/.test(value)) fail(400, '短文本不能换行。')
  if (item.format === 'link') {
    let url
    try { url = new URL(value) } catch { fail(400, '请输入完整的网页链接。') }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) fail(400, '只接受不含凭据的网页链接。')
  }
  if (item.pattern && !new RegExp(item.pattern).test(value)) {
    fail(400, item.patternHint || '内容格式不对，请检查后再提交。')
  }
  return value
}

export async function submitInline(env, user, stageId, itemKey, { courseId, value, filename, bytes }) {
  const { DB: db, BUCKET: bucket } = env
  const item = await allowedItem(db, user, stageId, itemKey, courseId)
  let objectKey = null
  let mime = null
  let text = null
  if (fileFormat(item.format)) {
    if (!bytes?.length || bytes.length > FILE_LIMIT) fail(400, '请选择大于 0 且不超过 10 MB 的文件。')
    filename = field(filename, '文件名', 220).replace(/[\u0000-\u001f\u007f/\\]/g, '_')
    mime = item.format === 'image' ? imageType(bytes) : 'application/octet-stream'
    objectKey = 'submissions/' + crypto.randomUUID()
    await bucket.put(objectKey, bytes)
  } else {
    if (bytes) fail(400, '这个交付物需要输入内容，不接受附件。')
    filename = null
    text = inlineValue(item, value)
  }
  try {
    if (objectKey && (await allowedItem(db, user, stageId, itemKey, courseId)).format !== item.format) {
      fail(409, '交付物刚被修改，请刷新后重试。')
    }
    await db.batch([
      statement(db, `INSERT INTO inline_submissions (stage_id, user_id, item_key, format, value, object_key, filename, mime_type)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(stage_id, user_id, item_key) DO UPDATE SET format=excluded.format, value=excluded.value,
          object_key=excluded.object_key, filename=excluded.filename, mime_type=excluded.mime_type`,
      stageId, user.id, itemKey, item.format, text, objectKey, filename, mime),
      statement(db, `INSERT INTO submission_events (stage_id, user_id, course_id, kind, answer, object_key, filename, mime_type, note,
        submitted_at, item_key, item_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', STRFTIME('%Y-%m-%dT%H:%M:%fZ', 'now'), ?, ?)`,
      stageId, user.id, courseId || null, item.format === 'image' ? 'screenshot' : objectKey ? 'file' : 'answer',
      text, objectKey, filename, mime, itemKey, item.name),
    ])
  } catch (error) {
    await removeObject(bucket, objectKey)
    throw error
  }
  await joinFromStage(db, user, courseId, stageId)
  return stageDetail(db, user, stageId, courseId)
}

export async function submitFile(env, user, stageId, kind, filename, bytes, courseId, note = '') {
  const { DB: db, BUCKET: bucket } = env
  await allowSubmission(db, user, stageId, kind, courseId)
  if (!bytes.length || bytes.length > FILE_LIMIT) fail(400, '文件大小须大于 0 且不超过 10 MB。')
  filename = field(filename, '文件名', 220).replace(/[\u0000-\u001f\u007f/\\]/g, '_')
  const mime = kind === 'screenshot' ? imageType(bytes) : 'application/octet-stream'
  note = field(note, '提交备注', 500, false)
  const previous = await statement(db, `
    SELECT object_key FROM submissions WHERE stage_id = ? AND user_id = ? AND kind = ?
  `, stageId, user.id, kind).first()
  const key = 'submissions/' + crypto.randomUUID()
  await bucket.put(key, bytes)
  try {
    await allowSubmission(db, user, stageId, kind, courseId)
    const result = await statement(db, `
      INSERT INTO submissions (stage_id, user_id, kind, object_key, filename, mime_type, course_id, note, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, STRFTIME('%Y-%m-%dT%H:%M:%fZ', 'now'))
      ON CONFLICT (stage_id, user_id, kind) DO UPDATE SET
        object_key = excluded.object_key, filename = excluded.filename,
        mime_type = excluded.mime_type, course_id = excluded.course_id, note = excluded.note, updated_at = excluded.updated_at
      WHERE submissions.object_key = ?
    `, stageId, user.id, kind, key, filename, mime, courseId || null, note, previous?.object_key ?? '').run()
    if (!result.meta.changes) fail(409, '该提交刚被覆盖，请刷新后重试。')
  } catch (error) {
    await removeObject(bucket, key)
    throw error
  }
  await joinFromStage(db, user, courseId, stageId)
  return stageDetail(db, user, stageId, courseId)
}

export async function downloadFile(env, user, stageId, kind, preview) {
  const id = requireUser(user)
  // Readers may retrieve their own past uploads after a method is disabled.
  const file = await statement(env.DB, `
    SELECT object_key, filename, mime_type FROM submissions WHERE stage_id = ? AND user_id = ? AND kind = ?
  `, stageId, id, kind).first()
  if (!file) fail(404, '没有对应的提交文件。')
  return serveFile(env, file, preview && kind === 'screenshot')
}

export async function downloadHistoricalFile(env, user, stageId, eventId, courseId) {
  return serveFile(env, await historicalFile(env.DB, user, stageId, eventId, courseId), false)
}

async function serveFile(env, file, inline) {
  const object = await env.BUCKET.get(file.object_key)
  if (!object) fail(404, '文件不存在，请重试。')
  const name = encodeURIComponent(file.filename.toWellFormed()).replace(/'/g, '%27')
  const disposition = inline ? 'inline' : 'attachment'
  return new Response(object.body, { headers: {
    'Cache-Control': 'private, no-store',
    'Content-Type': file.mime_type,
    'Content-Disposition': `${disposition}; filename*=UTF-8''${name}`,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  } })
}
