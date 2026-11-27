import { fail, requireUser, rows, statement } from './core.js'
import { sharedCourse } from './course-access.js'

const canRead = `(se.user_id = ?2 OR EXISTS (
  SELECT 1 FROM courses c JOIN course_stages cs ON cs.course_id = c.id AND cs.stage_id = se.stage_id
  WHERE c.id = se.course_id AND c.id = ?3 AND (c.owner_id = ?2 OR ${sharedCourse('?2')})
))`

export async function submissionTimeline(db, user, stageId, courseId) {
  if (!user) return []
  const sql = `
    SELECT se.id, se.kind, se.answer, se.filename, se.note, se.submitted_at, se.item_key, se.item_name,
      se.user_id = ?2 AS mine, u.name AS submitter
    FROM submission_events se JOIN users u ON u.id = se.user_id
    WHERE se.stage_id = ?1 AND ${canRead}
    ORDER BY se.id DESC LIMIT 20
  `
  return rows(statement(db, sql, stageId, user.id, courseId || null))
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
