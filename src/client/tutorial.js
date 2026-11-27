import { marked } from 'marked'
import { inlineDeliverable } from './inline-deliverables.js'

export const inlineDeliverables = markdown => marked.lexer(markdown).map(inlineDeliverable).filter(Boolean)

export const submissionKinds = ['answer', 'screenshot', 'file']
// 提交框必须带说明：{{submit:answer|这一题要交什么}}；不写说明的旧写法只读兼容。
export const submissionMarker = (kind, prompt = '') =>
  prompt ? `{{submit:${kind}|${prompt}}}` : `{{submit:${kind}}}`
export const askMarker = (question, options = []) =>
  `{{ask:${question}${options.length ? '|' + options.join(',') : ''}}}`

export function contentWidget(token) {
  if (token.type !== 'code') return
  const match = /^(prompt|details|fold)(?:\s+([^\n]*))?$/i.exec((token.lang ?? '').trim())
  if (!match) return
  return { type: match[1].toLowerCase() === 'prompt' ? 'prompt' : 'details', title: (match[2] ?? '').trim(), content: (token.text ?? '').replace(/\r?\n$/, '') }
}

export function fencedCode(info = '', content = '') {
  const heading = info.replace(/[\r\n]+/g, ' ').trim()
  const character = heading.includes('`') ? '~' : '`'
  const runs = [...content.matchAll(new RegExp('^\\s*(' + character + '{3,})', 'gm'))].map(match => match[1].length)
  const fence = character.repeat(Math.max(3, ...runs.map(length => length + 1)))
  return fence + heading + '\n' + content + '\n' + fence
}

export function widgetMarker(type, title = '', content = '') {
  return fencedCode(type + (title ? ' ' + title : ''), content)
}

export function readCodeToken(raw) {
  const token = marked.lexer(raw)[0]
  if (token?.type !== 'code') return
  const fenced = /^ {0,3}(`{3,}|~{3,})/.test(raw)
  return { language: token.lang || null, content: fenced ? (token.text ?? '').replace(/\r?\n$/, '') : token.text ?? '' }
}

function markerSpec(token) {
  if (token.type !== 'paragraph') return
  const match = /^\{\{submit:(answer|screenshot|file)(?:\|([^\n}]+))?\}\}$/.exec(token.raw.trim())
  if (!match) return
  return { kind: match[1], prompt: (match[2] ?? '').trim().slice(0, 300) }
}

export function submissionSpecs(markdown) {
  return marked.lexer(markdown).map(markerSpec).filter(Boolean)
}

// {{ask:问题}} 是文本框；{{ask:问题|选项1,选项2}} 是单选，前端自动补「其他」。
export function askField(token) {
  if (token.type !== 'paragraph') return
  const match = /^\{\{ask:(.+?)\}\}$/.exec(token.raw.trim())
  if (!match) return
  const [rawName, rawOptions = '', rawKey] = match[1].split('|')
  const name = rawName.trim()
  if (!name || name.length > 60 || /[\n{}]/.test(name)) return
  const options = rawOptions.split(/[,，]/).map(value => value.trim()).filter(Boolean)
  if (options.length > 12) return
  if (rawKey !== undefined && (!rawKey.startsWith('key=') || !rawKey.slice(4).trim()
    || rawKey.slice(4).length > 60 || /[\n{}]/.test(rawKey))) return
  return { name, options, ...(rawKey === undefined ? {} : { key: rawKey.slice(4).trim() }) }
}

export function tutorialFields(markdown) {
  return marked.lexer(markdown).map(askField).filter(Boolean)
}

export function tutorialTokens(markdown) {
  return marked.lexer(markdown).map(token => ({
    raw: token.raw, type: token.type, field: askField(token), submission: markerSpec(token),
    deliverable: inlineDeliverable(token), widget: contentWidget(token),
  }))
}

export function hasSubmissionMarker(markdown, kind) {
  return marked.lexer(markdown).some(token => markerSpec(token)?.kind === kind)
}

export function hasAskMarker(markdown, name) {
  return tutorialFields(markdown).some(field => (field.key ?? field.name) === name)
}

export function layoutTutorial(markdown, kinds) {
  const tokens = marked.lexer(markdown)
  const markers = tokens.map(token => {
    const deliverable = inlineDeliverable(token)
    if (deliverable && !deliverable.invalid) return { deliverable }
    const spec = markerSpec(token)
    if (spec) return spec
    const widget = contentWidget(token)
    if (widget) return { widget }
    const field = askField(token)
    return field ? { field } : null
  })

  const blocks = []
  const remaining = new Set(kinds)
  let start = 0
  function addSlots(end, slots) {
    const html = marked.parser(tokens.slice(start, end))
    if (html.trim()) blocks.push({ html })
    for (const slot of slots) {
      if (slot.widget) {
        blocks.push(slot)
        continue
      }
      if (slot.field || slot.deliverable) {
        blocks.push(slot)
        continue
      }
      const kind = slot.kind ?? slot
      if (remaining.delete(kind)) blocks.push(slot.kind ? slot : { kind })
    }
  }

  // 只有作者手动插入的 {{submit:...}} 才会出现在教程中间；其余提交框一律放到末尾的「交作业」。
  for (let index = 0; index < tokens.length; index++) {
    if (!markers[index]) continue
    addSlots(index, [markers[index]])
    start = index + 1
  }
  addSlots(tokens.length, [])
  return { blocks, remaining: [...remaining] }
}
