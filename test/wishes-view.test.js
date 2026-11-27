import assert from 'node:assert/strict'
import test from 'node:test'
import { wishBoard, wishPage } from '../src/client/wishes.js'

test('访客先看到登录引导，学习者则可发布和推荐课程', () => {
  const data = { items: [], status: 'open', page: 1 }
  const wish = { id: 'example', author: '学习者', title: '实战课', status: 'open',
    created_at: '2026-11-27 00:00:00', replies: { items: [] }, courses: [] }
  const user = { id: 'learner' }
  assert.match(wishBoard(data, null), /data-action="login"[^>]*>.*登录后发布许愿/)
  assert.match(wishBoard(data, user), /data-action="wish-new"/)
  assert.match(wishPage(wish, null), /登录后推荐/)
  assert.doesNotMatch(wishPage(wish, null), /data-form="wish-reply"/)
  assert.match(wishPage({ ...wish, mine: true }, user), /重新打开/)
  assert.match(wishPage(wish, user), /data-action="wish-picker"/)
})
