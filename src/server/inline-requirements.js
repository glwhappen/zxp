import { inlineDeliverables } from '../client/tutorial.js'
import { fail } from './core.js'

export function readInlineRequirements(tutorial) {
  const items = inlineDeliverables(tutorial)
  if (items.some(item => item.invalid)) fail(400, '教程里有格式不完整的交付物，请检查标记。')
  if (new Set(items.map(item => item.key)).size !== items.length) fail(400, '教程内交付物的编号不能重复，请重新插入重复项。')
  return items.filter(item => item.required).map(({ key, format }) => ({ key, format }))
}

export const inlineMissing = actor => `EXISTS (
  SELECT 1 FROM json_each(COALESCE(l.inline_required, s.inline_required)) r
  WHERE NOT EXISTS (SELECT 1 FROM inline_submissions i
    WHERE i.stage_id = s.id AND i.user_id = ${actor} AND i.item_key = r.value ->> '$.key'
      AND i.format = r.value ->> '$.format')
)`

export const inlineMissingItems = (requirements, entries) => requirements.filter(item =>
  !entries.some(entry => entry.item_key === item.key && entry.format === item.format))
