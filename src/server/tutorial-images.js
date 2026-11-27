import { fail, readBytes, requireUser, rows, statement } from './core.js'
import { editableCourse, readableCourse } from './course-access.js'
import { imageType } from './submissions.js'

const maxImage = 5 * 1024 * 1024
const placement = predicate => `EXISTS (
  SELECT 1 FROM course_stages cs JOIN courses c ON c.id = cs.course_id
  WHERE cs.stage_id = s.id AND (?3 IS NULL OR c.id = ?3) AND ${predicate('?1')}
)`

export async function uploadTutorialImage(request, env, user, stageId, courseId) {
  const actor = requireUser(user)
  const { DB: db, BUCKET: bucket } = env
  const access = statement(db, `SELECT 1 AS allowed FROM stages s WHERE s.id = ?2 AND (
    (?3 IS NULL AND s.owner_id = ?1) OR (?3 IS NOT NULL AND ${placement(editableCourse)}))`,
  actor, stageId, courseId)
  if (!(await access.first())) fail(404, '找不到可编辑的关卡，请先保存关卡。')
  let bytes
  try { bytes = await readBytes(request.body, maxImage) } catch (error) {
    if (error.status === 413) fail(413, '单张教程图片不能超过 5 MB。')
    throw error
  }
  if (!bytes.length) fail(400, '请选择非空图片。')
  const mime = imageType(bytes, '教程图片')
  const id = crypto.randomUUID()
  const key = `tutorial-images/${encodeURIComponent(courseId ?? 'original')}/${encodeURIComponent(stageId)}/${id}`
  await bucket.put(key, bytes)
  try {
    const result = await statement(db, `INSERT INTO tutorial_images (id, stage_id, course_id, object_key, mime_type)
      SELECT ?4, s.id, ?3, ?5, ?6 FROM stages s WHERE s.id = ?2 AND (
        (?3 IS NULL AND s.owner_id = ?1) OR (?3 IS NOT NULL AND ${placement(editableCourse)}))`,
    actor, stageId, courseId, id, key, mime).run()
    if (!result.meta.changes) fail(404, '找不到可编辑的关卡。')
  } catch (error) {
    try { await bucket.delete(key) } catch (cleanup) { console.error('Tutorial image cleanup failed', cleanup) }
    throw error
  }
  return { url: '/api/uploads/' + id }
}

export async function readTutorialImage(env, user, id, head) {
  const image = await statement(env.DB, `SELECT i.object_key, i.mime_type FROM tutorial_images i
    JOIN stages s ON s.id = i.stage_id WHERE i.id = ?2 AND (
      (i.course_id IS NULL AND s.owner_id = ?1)
      OR EXISTS (SELECT 1 FROM course_stages cs JOIN courses c ON c.id = cs.course_id
        WHERE cs.stage_id = s.id AND (i.course_id IS NULL OR i.course_id = c.id) AND ${readableCourse('?1')})
      OR EXISTS (SELECT 1 FROM courses c WHERE c.id = i.course_id AND ${editableCourse('?1')})
    )`, user?.id ?? '', id).first()
  const object = image && await env.BUCKET.get(image.object_key)
  if (!object) fail(404, '图片不存在或当前账号无权查看。')
  return new Response(head ? null : object.body, { headers: {
    'Content-Type': image.mime_type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  } })
}

export async function cleanTutorialImages(env, courseId) {
  try {
    if (courseId) {
      await statement(env.DB, `DELETE FROM tutorial_images AS i WHERE course_id = ? AND NOT EXISTS (
        SELECT 1 FROM course_stages cs WHERE cs.course_id = i.course_id AND cs.stage_id = i.stage_id
      ) AND NOT EXISTS (SELECT 1 FROM course_version_stages vs JOIN course_versions v ON v.id = vs.version_id
        WHERE v.course_id = i.course_id AND vs.stage_id = i.stage_id
        AND instr(vs.tutorial, '/api/uploads/' || i.id) > 0)`, courseId).run()
    }
    const pending = await rows(statement(env.DB, 'SELECT object_key FROM tutorial_image_cleanup LIMIT 50'))
    for (const { object_key: key } of pending) {
      try {
        await env.BUCKET.delete(key)
        await statement(env.DB, 'DELETE FROM tutorial_image_cleanup WHERE object_key = ?', key).run()
      } catch (error) { console.error('Tutorial image cleanup failed', error) }
    }
  } catch (error) { console.error('Tutorial image cleanup failed', error) }
}
