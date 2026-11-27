import { choice, fail, field, requireUser, rows, statement } from './core.js'
import { sharedCourse } from './course-access.js'

const canReview = `EXISTS (
  SELECT 1 FROM courses c JOIN course_stages cs ON cs.course_id = c.id AND cs.stage_id = se.stage_id
  WHERE c.id = se.course_id AND c.id = ?3 AND (c.owner_id = ?2 OR ${sharedCourse('?2')})
)`
const canRead = `(se.user_id = ?2 OR ${canReview})`
const latest = `NOT EXISTS (SELECT 1 FROM submission_events newer
  WHERE newer.stage_id = se.stage_id AND newer.user_id = se.user_id
  AND newer.item_key IS se.item_key AND (se.item_key IS NOT NULL OR newer.kind = se.kind) AND newer.id > se.id)`

export const reviewBlocked = (stage, actor) => `EXISTS (
  SELECT 1 FROM submission_events se WHERE se.stage_id = ${stage} AND se.user_id = ${actor}
  AND se.review_status = 'revise' AND ${latest}
)`

export async function submissionTimeline(db, user, stageId, courseId, { ownOnly = false, before = null, limit = 20 } = {}) {
  if (!user) return []
  const sql = `
    SELECT se.id, se.kind, se.answer, se.filename, se.note, se.submitted_at, se.item_key, se.item_name,
      se.user_id = ?2 AS mine, u.name AS submitter, u.learner_type AS learnerType, se.review_status AS reviewStatus,
      se.review_feedback AS feedback, se.reviewed_at AS reviewedAt,
      ${canReview} AS canReview
    FROM submission_events se JOIN users u ON u.id = se.user_id
    WHERE se.stage_id = ?1 AND ${ownOnly ? 'se.user_id = ?2' : canRead} AND (?4 IS NULL OR se.id < ?4)
    ORDER BY se.id DESC LIMIT ?5
  `
  return rows(statement(db, sql, stageId, user.id, courseId || null, before, limit))
}

export async function reviewSubmission(db, user, stageId, eventId, input) {
  const actor = requireUser(user)
  if (!/^\d{1,16}$/.test(eventId) || !Number.isSafeInteger(Number(eventId))) fail(404, '找不到可验收的提交。')
  const courseId = field(input.courseId, '课程编号', 100)
  const status = choice(input.status, ['passed', 'revise'], '验收结果')
  const feedback = field(input.feedback, '验收反馈', 1000)
  const [result] = await db.batch([
    statement(db, `UPDATE submission_events AS se SET review_status = ?5, review_feedback = ?6, reviewed_by = ?2,
      reviewed_at = STRFTIME('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE se.stage_id = ?1 AND se.id = ?4 AND ${canReview} RETURNING id`,
    stageId, actor, courseId, Number(eventId), status, feedback),
    statement(db, `DELETE FROM progress WHERE stage_id = ?1 AND user_id IN (
      SELECT se.user_id FROM submission_events se WHERE se.id = ?4 AND se.stage_id = ?1
      AND se.review_status = 'revise' AND ${canReview} AND ${latest}
    )`, stageId, actor, courseId, Number(eventId)),
  ])
  if (!result.results.length) fail(404, '找不到可验收的提交。')
  return submissionTimeline(db, user, stageId, courseId)
}

export async function historicalFile(db, user, stageId, eventId, courseId) {
  const actor = requireUser(user)
  if (!/^\d{1,16}$/.test(eventId)) fail(404, '没有对应的提交文件。')
  const file = await statement(db, `
    SELECT se.object_key, se.filename, se.mime_type
    FROM submission_events se
    WHERE se.stage_id = ?1 AND se.id = ?4 AND se.object_key IS NOT NULL AND ${canRead}
  `, stageId, actor, courseId || null, Number(eventId)).first()
  if (!file) fail(404, '没有对应的提交文件。')
  return file
}
