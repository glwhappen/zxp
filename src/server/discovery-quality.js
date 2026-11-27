import { lessonQuality } from '../client/lesson-quality.js'
import { enabledMethods } from '../shared.js'
import { rows, statement } from './core.js'

export async function discoverableCourses(db, catalog) {
  const candidates = catalog.filter(course => !course.example && course.stageCount > 0 && !course.labels.includes('draft'))
  if (!candidates.length) return []
  const entries = await rows(statement(db, `
    SELECT cs.course_id AS courseId, COALESCE(l.tutorial, s.tutorial) AS tutorial,
      COALESCE(l.methods, s.methods) AS methods
    FROM course_stages cs JOIN stages s ON s.id = cs.stage_id
    LEFT JOIN course_stage_content l ON l.course_id = cs.course_id AND l.stage_id = cs.stage_id
    WHERE cs.course_id IN (SELECT value FROM json_each(?))
  `, JSON.stringify(candidates.map(course => course.id))))
  const rejected = new Set()
  const checked = new Map()
  for (const stage of entries) {
    checked.set(stage.courseId, (checked.get(stage.courseId) ?? 0) + 1)
    if (!rejected.has(stage.courseId) && !lessonQuality(stage.tutorial, enabledMethods(stage.methods)).ready) rejected.add(stage.courseId)
  }
  return candidates.filter(course => !rejected.has(course.id) && checked.get(course.id) === course.stageCount)
}
