import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('./prompt.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
const md = readFileSync(new URL('../references/realism.md', import.meta.url), 'utf8')
const blocks = md.split('<!-- rules -->')[1].split('```').filter((_, i) => i % 2).map(s => s.trim())

test('lists all 20 effects in image order', () => {
  const { status, stdout, stderr } = run()
  assert.equal(status, 0, stderr)
  const ids = stdout.trim().split('\n').map(line => Number(line.trim().split(' ')[0]))
  assert.deepEqual(ids, Array.from({ length: 20 }, (_, i) => i + 1))
})

test('prints the shared instructions once and each selected prompt in request order', () => {
  assert.equal(blocks.length, 21)
  const { status, stdout, stderr } = run('19', '1', '19', '18')
  assert.equal(status, 0, stderr)
  assert.equal(stdout, [0, 19, 1, 18].map(i => blocks[i]).join('\n\n') + '\n')
})

test('rejects bad selections without printing partial prompts', () => {
  for (const bad of ['0', '21', '2x']) {
    const { status, stdout, stderr } = run('1', bad)
    assert.equal(status, 2)
    assert.equal(stdout, '')
    assert.ok(stderr.includes(bad))
  }
})
