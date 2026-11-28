import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveConditionals } from '../src/client/conditionals.js'

test('块级分支按已提交的选择显示对应内容', () => {
  const markdown = '前\n{{#if:os=Windows}}按 Win + R\n{{#else}}按 Command + 空格\n{{/if}}\n后'
  assert.equal(resolveConditionals(markdown, { os: 'Windows' }), '前\n按 Win + R\n\n后')
  assert.equal(resolveConditionals(markdown, { os: 'macOS' }), '前\n按 Command + 空格\n\n后')
})

test('行内分支在没有选择时退回到第三段或空字符串', () => {
  const markdown = '打开 {{if:os=Windows|「运行」|终端}}再输入命令。'
  assert.equal(resolveConditionals(markdown, { os: 'Windows' }), '打开 「运行」再输入命令。')
  assert.equal(resolveConditionals(markdown, {}), '打开 终端再输入命令。')
  assert.equal(resolveConditionals('只有 {{if:os=Windows|这一段}}', {}), '只有 ')
})

test('值和选择都能带空格与大小写差异', () => {
  assert.equal(resolveConditionals('{{if:os=windows|A|B}}', { os: 'Windows' }), 'A')
  assert.equal(resolveConditionals('{{#if:os=Windows}}A{{/if}}', { os: ' windows ' }), 'A')
})

test('没有条件标记时原样返回', () => {
  const markdown = '普通教程 {{value:token}} 和代码 `ls`'
  assert.equal(resolveConditionals(markdown, { os: 'Windows' }), markdown)
})

test('教程里的取值标记会换成已提交内容，没提交时给出可读占位而不是原样吐标记', async () => {
  const { fillTutorialValues } = await import('../src/client/tutorial-values.js')
  assert.equal(fillTutorialValues('- 地址：{{value:webhook}}', { webhook: 'https://open.feishu.cn/x' }), '- 地址：https://open.feishu.cn/x')
  assert.equal(fillTutorialValues('- 地址：{{value:webhook}}', {}), '- 地址：【你自己的 webhook，需要在这里填上】')
  assert.equal(fillTutorialValues('{{if:os=Windows|A|B}} {{value:os}}', { os: 'Windows' }), 'A Windows')
  assert.equal(fillTutorialValues('值里的 <脚本> 会被去掉：{{value:cmd}}', { cmd: '<script>ls</script>' }), '值里的 <脚本> 会被去掉：scriptls/script')
})
