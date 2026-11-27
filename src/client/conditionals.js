// 教程里的条件分支：让同一门课按学习者前面的选择显示不同内容。
// 例如第 1 关选了 Windows，后面就只显示 Windows 的步骤。
//
// 块级：
// {{#if:os=Windows}}
// Windows 的整段内容
// {{#else}}
// 其他情况的内容（可省略）
// {{/if}}
//
// 行内：
// {{if:os=Windows|按 Win + R|按 Command + 空格}}
//   第三段是「不匹配时显示什么」，可省略，省略就显示为空。

const KEY = '[a-z0-9-]{1,64}'
const BLOCK = new RegExp('\\{\\{#if:(' + KEY + ')=([^}]*)\\}\\}([\\s\\S]*?)\\{\\{/if\\}\\}', 'g')
const INLINE = new RegExp('\\{\\{if:(' + KEY + ')=([^}|]*)\\|([^}|]*)(?:\\|([^}]*))?\\}\\}', 'g')

const clean = value => value.trim().toLowerCase()

function branch(body, values, key, expected) {
  const [yes, no = ''] = body.split('{{#else}}')
  return clean(values[key] ?? '') === clean(expected) ? yes : no
}

export function resolveConditionals(markdown, values = {}) {
  if (typeof markdown !== 'string' || !markdown.includes('{{')) return markdown
  let text = markdown
  // 块级可以嵌套一层层剥，直到没有匹配；行内独立处理。
  for (let index = 0; index < 8; index += 1) {
    const next = text.replace(BLOCK, (_, key, expected, body) => branch(body, values, key, expected))
    if (next === text) break
    text = next
  }
  return text.replace(INLINE, (whole, key, expected, yes, no = '') =>
    clean(values[key] ?? '') === clean(expected) ? yes : no)
}
