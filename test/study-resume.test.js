import assert from 'node:assert/strict'
import test from 'node:test'
import { createStudyResume, resumeTarget } from '../src/client/study-resume.js'

const first = { id: 'first', title: '第一关' }
const second = { id: 'second', title: '第二关' }
const course = { id: 'course', title: '实战课', stages: [first, second] }

test('续学保留未学完的当前关卡，完成时前往下一个可学关卡', () => {
  assert.equal(resumeTarget(course, 'first').stageId, 'first')
  const learning = { ...course, stages: [{ ...first, learned: true }, second] }
  assert.equal(resumeTarget(learning, 'first'), undefined)
  assert.equal(resumeTarget(learning, 'first', true).stageId, 'second')
  assert.equal(resumeTarget({ ...course, learningLocked: true }, 'first'), undefined)
  assert.equal(resumeTarget({ ...course, stages: [{ ...first, locked: true }] }, 'first'), undefined)
})

test('访客和各账号隔离，刷新后保留书签，课程学完后清除', () => {
  const disk = new Map()
  const storage = () => ({
    getItem: key => disk.get(key) ?? null,
    setItem: (key, value) => disk.set(key, value),
    removeItem: key => disk.delete(key),
  })
  const account = { id: 'learner' }
  const other = { id: 'other' }
  const resume = createStudyResume(storage)
  resume.remember(null, course, 'second')
  resume.remember(account, course, 'first')
  const afterReload = createStudyResume(storage)
  assert.equal(afterReload.read(null).stageId, 'second')
  assert.equal(afterReload.read(account).stageId, 'first')
  assert.equal(afterReload.read(other), null)
  afterReload.remember(account, { ...course, stages: course.stages.map(stage => ({ ...stage, learned: true })) }, 'second', true)
  assert.equal(afterReload.read(account), null)
  assert.equal(afterReload.read(null).stageId, 'second')
})

test('浏览器禁用存储时，本次打开仍可继续学习', () => {
  const resume = createStudyResume(() => { throw new Error('storage disabled') })
  assert.equal(resume.read(null), null)
  resume.remember(null, course, 'first')
  assert.equal(resume.read(null).stageId, 'first')
})
