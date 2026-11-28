import { resolveConditionals } from './conditionals.js'

// 教程里可以用 {{value:键}} 引用学习者自己已经提交过的内容（例如他填的 Webhook 地址），
// 这样下一步的提示词能直接复制使用；没填过就显示一个可读的占位，而不是把标记原样吐给读者。
const clean = value => String(value).replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim()

export function fillTutorialValues(markdown, values = {}) {
  if (typeof markdown !== 'string' || !markdown.includes('{{')) return markdown
  const withBranches = resolveConditionals(markdown, values)
  return withBranches.replace(/\{\{value:([a-z0-9-]{1,64})\}\}/g, (whole, key) => {
    const value = values[key]
    if (typeof value !== 'string' || !value.trim()) return `【你自己的 ${key}，需要在这里填上】`
    return clean(value)
  })
}
