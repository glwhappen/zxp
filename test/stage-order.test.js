import assert from 'node:assert/strict'
import test from 'node:test'
import { moveCourseStage } from '../src/client/stage-order.js'

test('可以调整独立关卡的顺序，越界不改变原顺序', () => {
  const ids = ['intro', 'practice', 'review']
  assert.deepEqual(moveCourseStage(ids, {}, 'practice', -1).ids, ['practice', 'intro', 'review'])
  assert.equal(moveCourseStage(ids, {}, 'intro', -1).ids, ids)
  assert.deepEqual(ids, ['intro', 'practice', 'review'])
})

test('排序不能静默移除或颠倒前置关卡', () => {
  const ids = ['intro', 'practice', 'review']
  const requires = { practice: ['intro'] }
  assert.deepEqual(moveCourseStage(ids, requires, 'practice', -1),
    { ids, conflict: { prerequisite: 'intro', dependent: 'practice' } })
  assert.deepEqual(moveCourseStage(ids, requires, 'intro', 1),
    { ids, conflict: { prerequisite: 'intro', dependent: 'practice' } })
  assert.deepEqual(moveCourseStage(ids, requires, 'review', -1).ids, ['intro', 'review', 'practice'])
  assert.deepEqual(requires, { practice: ['intro'] })
})
