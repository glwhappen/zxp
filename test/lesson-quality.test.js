import assert from 'node:assert/strict'
import test from 'node:test'
import { lessonQuality, lessonQualityMessage } from '../src/client/lesson-quality.js'
import { deliverableMarker } from '../src/client/inline-deliverables.js'

test('正文门槛排除围栏、图片文字、独立交付标记和链接地址', () => {
  const marker = deliverableMarker({ key: 'result', name: '运行记录', format: 'output', prompt: '贴结果', acceptance: '含成功状态', required: true })
  const padding = '说明'.repeat(500)
  const body = '第一步。\n\n![截图' + padding + '](https://example.com/' + padding + ')\n\n```sh\n' + padding + '\n```\n\n' + marker
  assert.deepEqual(lessonQuality(body), { prose: 3, hasDeliverable: true, ready: false })
  assert.equal(lessonQuality('步骤'.repeat(400) + '\n\n' + marker).ready, true)
})

test('没有可提交项不能达标；旧提交标记必须启用且有说明', () => {
  const body = '步骤'.repeat(420)
  assert.match(lessonQualityMessage(body, []), /没有可提交.*仍可保存/)
  const legacy = body + '\n\n{{submit:answer|写清这一步的结果}}'
  assert.equal(lessonQuality(legacy, []).ready, false)
  assert.equal(lessonQuality(legacy, ['answer']).ready, true)
})
