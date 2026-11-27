export const formats = { confirm: '确认勾选', single: '单选', multiple: '多选', short: '短文本', text: '长文本',
  image: '图片', file: '文件', link: '链接', output: '命令输出' }

export const choiceFormat = format => format === 'single' || format === 'multiple'
export const fileFormat = format => format === 'image' || format === 'file'

export function inlineDeliverable(token) {
  if (token.type !== 'paragraph') return
  const raw = token.raw.trim()
  if (!raw.startsWith('{{deliverable:')) return
  try {
    if (!raw.endsWith('}}')) throw new Error()
    const item = JSON.parse(raw.slice(14, -2))
    const { key, name, format, prompt, acceptance, required, options = [], pattern, patternHint } = item
    if (typeof key !== 'string' || !/^[a-z0-9-]{1,64}$/.test(key) || !Object.hasOwn(formats, format)
      || ![[name, 120], [prompt, 300], [acceptance, 1000]].every(([value, max]) =>
        typeof value === 'string' && value.trim() && value.length <= max)
      || typeof required !== 'boolean' || !Array.isArray(options)
      || (choiceFormat(format) ? options.length < 2 || options.length > 12 || new Set(options).size !== options.length
        || options.some(option => typeof option !== 'string' || !option.trim() || option.length > 100) : options.length !== 0)
      || (pattern !== undefined && (typeof pattern !== 'string' || !pattern.trim() || pattern.length > 200
        || (() => { try { new RegExp(pattern); return false } catch { return true } })()))
      || (patternHint !== undefined && (typeof patternHint !== 'string' || !patternHint.trim() || patternHint.length > 200))
    ) throw new Error()
    return { key, name, format, prompt, acceptance, required, options,
      ...(pattern === undefined ? {} : { pattern: pattern.trim() }),
      ...(patternHint === undefined ? {} : { patternHint: patternHint.trim() }) }
  } catch {
    return { invalid: true }
  }
}

export const deliverableMarker = item => '{{deliverable:' + JSON.stringify(item) + '}}'
