import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { inlineDeliverables, tutorialTokens } from '../src/client/tutorial.js'
import { categories } from '../src/client/views.js'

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
