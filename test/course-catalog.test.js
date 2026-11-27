import assert from 'node:assert/strict'
import test from 'node:test'
import { filterCatalog } from '../src/client/course-catalog.js'

const courses = [
  { title: 'AI 绘图', description: '动手绘制封面', category: 'AI 创作' },
  { title: '内容排版', description: '用 AI 生成封面', category: '效率工具' },
  { title: '数据清洗', description: null, category: '效率工具' },
]

test('分类与关键词同时生效，多个词可分别匹配标题、简介和分类', () => {
  assert.deepEqual(filterCatalog(courses, '效率工具', '  ai  封面 '), [courses[1]])
  assert.deepEqual(filterCatalog(courses, '', 'ai 封面'), courses.slice(0, 2))
  assert.deepEqual(filterCatalog(courses, 'AI 创作', '排版'), [])
  assert.deepEqual(filterCatalog(courses, '', ' 数据 效率 '), [courses[2]])
  assert.deepEqual(filterCatalog(courses, '', ' '), courses)
})
