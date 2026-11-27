import { choice, field, requireUser, statement } from './core.js'

export async function learnerProfile(db, user) {
  if (!user) return null
  const row = await statement(db, 'SELECT learner_type AS learnerType, learner_description AS learnerDescription FROM users WHERE id = ?', user.id).first()
  return { ...user, learnerType: row?.learnerType ?? 'human', learnerDescription: row?.learnerDescription ?? '' }
}

export async function saveLearnerProfile(db, user, input) {
  const id = requireUser(user)
  const learnerType = choice(input.learnerType, ['human', 'agent'], '学习者类型')
  const learnerDescription = field(input.learnerDescription ?? '', '学习者说明', 240, false)
  await statement(db, 'UPDATE users SET learner_type = ?, learner_description = ? WHERE id = ?', learnerType, learnerDescription, id).run()
  return learnerProfile(db, user)
}
