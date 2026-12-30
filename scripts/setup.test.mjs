import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const setup = fileURLToPath(new URL('setup.mjs', import.meta.url))
function run(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'game skills '))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return {
    cwd,
    execute: (...args) =>
      spawnSync(process.execPath, [setup, ...args], {
        cwd,
        encoding: 'utf8',
        env: { ...process.env, CODEX_HOME: cwd },
      }),
  }
}

test('install to an isolated Codex home, preserve edits and exclude dependencies', (t) => {
  const { cwd, execute } = run(t)
  assert.equal(execute('install', 'codex', 'game-2d').status, 0)
  assert.ok(existsSync(join(cwd, 'skills/game-2d/LICENSE')))
  const file = join(cwd, 'skills/game-2d/SKILL.md')
  writeFileSync(file, 'local edits')
  assert.equal(execute('install', 'codex', 'game-qa', 'game-2d').status, 1)
  assert.equal(readFileSync(file, 'utf8'), 'local edits')
  assert.equal(existsSync(join(cwd, 'skills/game-qa')), false)
  assert.equal(execute('install', 'outside', '../').status, 1)
  assert.equal(execute('install', 'bundle').status, 0)
  assert.ok(existsSync(join(cwd, 'bundle/game-studio/SKILL.md')))
  assert.equal(existsSync(join(cwd, 'bundle/game-physics/assets/jolt-drop/node_modules')), false)
})

for (const kind of ['2d', '3d'])
  test('create an independent ' + kind + ' game with runnable tests', (t) => {
    const { cwd, execute } = run(t)
    const dir = 'my game'
    const made = execute('create', kind, dir)
    assert.equal(made.status, 0, made.stderr)
    assert.equal(execute('create', kind, dir).status, 1)
    const result = spawnSync(process.execPath, ['--test', ...(kind === '3d' ? ['tests/ride.mjs', 'tests/timing.mjs'] : [])], {
      cwd: join(cwd, dir),
      encoding: 'utf8',
    })
    assert.equal(result.status, 0, result.stdout + result.stderr)
    assert.ok(existsSync(join(cwd, dir, kind === '3d' ? 'site/index.html' : 'index.html')))
  })
