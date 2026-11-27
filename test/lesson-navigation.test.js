import assert from 'node:assert/strict'
import test from 'node:test'
import { courseStart, lessonNeighbors } from '../src/client/lesson-navigation.js'

const first = { id: 'first', learned: true }
const second = { id: 'second', locked: true, requires: ['first', 'third'] }
const third = { id: 'third', learned: false }
const course = { stages: [first, second, third] }

test('课程入口跳过锁定关卡，学完后可复习，整课锁定时不跳转', () => {
  assert.deepEqual(courseStart(course), { stage: third, review: false })
  assert.deepEqual(courseStart({ stages: [first] }), { stage: first, review: true })
  assert.equal(courseStart({ ...course, learningLocked: true }), null)
  assert.equal(courseStart({ stages: [second] }), null)
})

test('关卡上一关跳过锁定项，下一关准确提示尚未完成的前置', () => {
  assert.deepEqual(lessonNeighbors(course, 'first'), { previous: undefined, next: second, nextRequirements: [third], allLearned: false })
  assert.deepEqual(lessonNeighbors(course, 'third'), { previous: first, next: undefined, nextRequirements: [], allLearned: false })
  assert.equal(lessonNeighbors({ stages: [first] }, 'first').allLearned, true)
  assert.equal(lessonNeighbors(course, 'unknown'), null)
})
