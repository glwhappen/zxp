import assert from 'node:assert/strict'
import test from 'node:test'
import { deliverableMarker } from '../src/client/inline-deliverables.js'
import { lessonBlocks } from '../src/client/quick-lesson.js'
import { inlineDeliverables, layoutTutorial } from '../src/client/tutorial.js'
import { readInlineRequirements } from '../src/server/inline-requirements.js'

const item = { key: 'first-image', name: '第一张图', format: 'image', prompt: '拍下起始界面', acceptance: '能看到标题', required: true }
const first = deliverableMarker(item)
const second = deliverableMarker({ ...item, key: 'second-image', name: '第二张图', required: false })

test('独立交付物按正文顺序渲染，折叠说明和代码示例不会产生活跃交付物', () => {
  const tutorial = ['起始步骤', first, '中间步骤', second, '最后核对', '```md\n' + first + '\n```'].join('\n\n')
  const { blocks, remaining } = layoutTutorial(tutorial, [])
  assert.deepEqual(blocks.map(block => block.deliverable?.key ?? />([^<]+)/.exec(block.html)?.[1]),
    ['起始步骤', 'first-image', '中间步骤', 'second-image', '最后核对'])
  assert.deepEqual(remaining, [])
  assert.deepEqual(readInlineRequirements(tutorial), [{ key: 'first-image', format: 'image' }])
  assert.deepEqual(lessonBlocks(tutorial).filter(block => block.deliverable).map(block => block.deliverable.key),
    ['first-image', 'second-image'])
  assert.equal(inlineDeliverables('```details\n' + first + '\n```').length, 0)
})

test('同一编号重复或标记错误时不能保存', () => {
  assert.throws(() => readInlineRequirements(first + '\n\n' + first), /不能重复/)
  assert.throws(() => readInlineRequirements('{{deliverable:{}}}'), /格式不完整/)
})

test('确认勾选不需要选项，格式校验只接受能编译的正则并保留提示', () => {
  const confirm = JSON.parse(deliverableMarker({ key: 'agree', name: '确认已读完', format: 'confirm',
    prompt: '确认读完了说明', acceptance: '勾选即可', required: true }).slice('{{deliverable:'.length, -2))
  assert.equal(inlineDeliverables(deliverableMarker(confirm))[0].format, 'confirm')
  assert.equal(inlineDeliverables(deliverableMarker({ ...confirm, options: ['甲'] }))[0].invalid, true)

  const guarded = JSON.parse(deliverableMarker({ key: 'hook', name: '地址', format: 'link', prompt: '填地址',
    acceptance: '飞书机器人地址', required: true, pattern: '^https://open\\.feishu\\.cn/', patternHint: '不是飞书地址' })
    .slice('{{deliverable:'.length, -2))
  const parsed = inlineDeliverables(deliverableMarker(guarded))[0]
  assert.equal(parsed.pattern, '^https://open\\.feishu\\.cn/')
  assert.equal(parsed.patternHint, '不是飞书地址')
  assert.equal(inlineDeliverables(deliverableMarker({ ...guarded, pattern: 'https://([' }))[0].invalid, true)
  assert.equal(inlineDeliverables(deliverableMarker({ ...guarded, patternHint: ' ' }))[0].invalid, true)
})
