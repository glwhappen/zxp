import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { inlineDeliverables, tutorialTokens } from '../src/client/tutorial.js'
import { categories } from '../src/client/views.js'
import { lessonQuality } from '../src/client/lesson-quality.js'

test('课程草稿包含发布字段、连续关卡、有说明的真实提交点和素材出处', () => {
  const directory = new URL('../docs/course-drafts/', import.meta.url)
  const reference = '04-feishu-bot-beginner.md'
  const files = readdirSync(directory).filter(file => file.endsWith('.md') && file !== reference)
  assert.ok(files.length >= 3)
  let agentCount = 0
  for (const file of files) {
    assert.match(file, /^\d{2}-[a-z]+(?:-[a-z]+)*\.md$/)
    const draft = readFileSync(new URL(file, directory), 'utf8')
    const frontmatter = /^---\n([\s\S]+?)\n---\n/.exec(draft)
    assert.ok(frontmatter, file)
    const agentVersion = frontmatter[1].includes('Agent 可执行版')
    if (agentVersion) agentCount++
    for (const field of ['title', 'summary', 'category', 'tags', 'level', 'audience', 'prerequisites']) {
      assert.match(frontmatter[1], new RegExp('^' + field + ': .+', 'm'), file)
    }
    const category = /^category: "([^"]+)"$/m.exec(frontmatter[1])?.[1]
    assert.ok(categories.includes(category), file)
    const parts = draft.slice(frontmatter[0].length).split(/^## 素材出处\s*$/m)
    assert.equal(parts.length, 2, file)
    assert.ok(parts[1].trim(), file)
    const stages = [...parts[0].matchAll(/^## 关卡 (\d+) ｜ (.+)\n([\s\S]*?)(?=^## 关卡 |$(?![\s\S]))/gm)]
    assert.ok(stages.length > 0, file)
    for (const [index, [, number, , body]] of stages.entries()) {
      assert.equal(Number(number), index + 1, file)
      assert.match(body, /^- 一句话目标：.+\n- 前置：(?:无|第 \d+ 关)\n- 学会标准：.+\n\n### 教程\n/, file)
      const submissions = inlineDeliverables(body)
      assert.ok(submissions.length > 0 && submissions.every(item => !item.invalid && item.prompt && item.acceptance), file)
      const tokens = tutorialTokens(body.slice(body.indexOf('### 教程') + '### 教程'.length)).filter(token => token.type !== 'space')
      let proseCount = 0
      for (const [position, token] of tokens.entries()) {
        if (token.deliverable) {
          assert.ok(proseCount >= 200 && proseCount <= 400, `${file} 第 ${number} 关：提交点前有 ${proseCount} 字正文`)
          proseCount = 0
          if (agentVersion) assert.equal(tokens[position - 1]?.widget?.type, 'prompt', file)
        } else if (token.type === 'paragraph') proseCount += [...token.raw.replace(/\s/g, '')].length
      }
      assert.ok(proseCount > 0 && proseCount < 200, `${file} 第 ${number} 关需要收尾文字`)
    }
  }
  assert.ok(agentCount >= 2)
})

test('重写课程逐关达到发布深度，提交点沿步骤分布', () => {
  const directory = new URL('../docs/course-drafts/rewrites/', import.meta.url)
  const rewritePlan = {
    '01-ai-excel-workbook.md': 6,
    '02-claude-feishu-pipeline.md': 7,
    '03-oidc-website-login.md': 5,
  }
  const files = readdirSync(directory).filter(file => file.endsWith('.md'))
  assert.ok(files.includes('01-ai-excel-workbook.md'))
  assert.ok(files.includes('02-claude-feishu-pipeline.md'))
  for (const file of files) {
    const text = readFileSync(new URL(file, directory), 'utf8')
    const header = /^---\n([\s\S]+?)\n---\n/.exec(text)?.[1]
    assert.ok(header, file)
    for (const field of ['title', 'summary', 'category', 'tags', 'level', 'audience', 'prerequisites']) {
      assert.match(header, new RegExp('^' + field + ': .+', 'm'), file)
    }
    const category = /^category: "([^"]+)"$/m.exec(header)?.[1]
    assert.ok(categories.includes(category), file)
    const [main, sources] = text.split(/^## 素材出处\s*$/m)
    assert.ok(sources?.trim(), file)
    const stages = [...main.matchAll(/^## 关卡 (\d+) ｜ (.+)\n([\s\S]*?)(?=^## 关卡 |$(?![\s\S]))/gm)]
    assert.equal(stages.length, rewritePlan[file], file)
    for (const [index, [, number, , stage]] of stages.entries()) {
      const label = `${file} 第 ${number} 关`
      assert.equal(Number(number), index + 1, label)
      assert.match(stage, /^- 一句话目标：.+\n- 前置：(?:无|第 \d+ 关)\n- 学会标准：.+\n\n### 教程\n/, label)
      const tutorial = stage.split('### 教程\n')[1]
      const quality = lessonQuality(tutorial)
      assert.ok(quality.ready, `${label} 正文仅 ${quality.prose} 字或缺少交付物`)
      assert.match(tutorial, /若|如果|遇到|失败|报错/, label)
      const keys = new Set()
      let count = 0
      for (const token of tutorialTokens(tutorial)) {
        if (token.deliverable) {
          const item = token.deliverable
          assert.ok(count >= 200 && count <= 400, `${label} 提交前有 ${count} 字正文`)
          assert.ok(!keys.has(item.key) && !item.invalid && item.acceptance && item.prompt, label)
          keys.add(item.key)
          count = 0
        } else if (token.type === 'paragraph') count += [...token.raw.replace(/\s/g, '')].length
      }
      assert.ok(keys.size >= 2 && count > 0 && count < 200, label)
    }
  }
})
