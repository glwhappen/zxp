import { marked } from 'marked'
import { inlineDeliverables, submissionSpecs, tutorialTokens } from './tutorial.js'

export const LESSON_PROSE_MIN = 800

export function lessonQuality(tutorial = '', methods = []) {
  const body = tutorialTokens(tutorial).filter(token => !token.field && !token.submission && !token.deliverable && !token.widget)
    .map(token => token.raw).join('')
  let prose = 0
  const ignored = new WeakSet()
  marked.walkTokens(marked.lexer(body), token => {
    if (ignored.has(token)) return
    if (token.type === 'image') marked.walkTokens(token.tokens ?? [], child => ignored.add(child))
    if (token.type === 'text' && !token.tokens && !token.escaped) {
      prose += (token.text.replace(/&(?:#\w+|[a-z]+);/gi, '').match(/[\p{L}\p{N}]/gu) ?? []).length
    }
  })
  const hasDeliverable = inlineDeliverables(tutorial).some(item => !item.invalid)
    || submissionSpecs(tutorial).some(item => methods.includes(item.kind) && item.prompt.length >= 4)
  return { prose, hasDeliverable, ready: prose >= LESSON_PROSE_MIN && hasDeliverable }
}

export function lessonQualityMessage(tutorial, methods) {
  const { prose, hasDeliverable } = lessonQuality(tutorial, methods)
  const problems = []
  if (prose < LESSON_PROSE_MIN) problems.push(`正文约 ${prose} 字，少于 ${LESSON_PROSE_MIN} 字`)
  if (!hasDeliverable) problems.push('还没有可提交的交付物')
  return problems.length ? problems.join('；') + '。仍可保存，但课程暂不进入探索和推荐。' : ''
}
