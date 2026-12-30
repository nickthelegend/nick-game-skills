import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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
    const result = spawnSync(
      process.execPath,
      ['--test', ...(kind === '3d' ? ['tests/ride.mjs', 'tests/timing.mjs'] : [])],
      {
        cwd: join(cwd, dir),
        encoding: 'utf8',
      },
    )
    assert.equal(result.status, 0, result.stdout + result.stderr)
    assert.ok(existsSync(join(cwd, dir, kind === '3d' ? 'site/index.html' : 'index.html')))
  })

test('Unity import preserves project settings, existing assets and orphaned GUIDs', (t) => {
  const { cwd, execute } = run(t)
  const dest = join(cwd, 'Unity project')
  mkdirSync(join(dest, 'Assets'), { recursive: true })
  mkdirSync(join(dest, 'ProjectSettings'))
  const version = join(dest, 'ProjectSettings/ProjectVersion.txt')
  writeFileSync(version, 'm_EditorVersion: 2022.3.1f1')
  assert.equal(execute('add', 'unity', dest).status, 1)
  writeFileSync(version, 'm_EditorVersion: 6000.0.1f1')
  const meta = join(dest, 'Assets/Tideglass.meta')
  writeFileSync(meta, 'keep this')
  assert.equal(execute('add', 'unity', dest).status, 1)
  assert.equal(readFileSync(meta, 'utf8'), 'keep this')
  rmSync(meta)
  const copied = execute('add', 'unity', dest)
  assert.equal(copied.status, 0, copied.stderr)
  const gate = join(dest, 'Assets/Tideglass/Crossing.cs')
  assert.ok(existsSync(gate))
  writeFileSync(gate, 'edited')
  assert.equal(execute('add', 'unity', dest).status, 1)
  assert.equal(readFileSync(gate, 'utf8'), 'edited')
  assert.equal(readFileSync(version, 'utf8'), 'm_EditorVersion: 6000.0.1f1')
})

test('Unreal import requires an unambiguous native project and leaves the descriptor alone', (t) => {
  const { cwd, execute } = run(t)
  const desc = JSON.stringify({ EngineAssociation: '5.6', Modules: [{ Name: 'Dock' }] })
  writeFileSync(join(cwd, 'Dock.uproject'), desc)
  assert.equal(execute('add', 'unreal', cwd).status, 1)
  mkdirSync(join(cwd, 'Source'))
  writeFileSync(join(cwd, 'Source/Dock.Target.cs'), '// fixture')
  writeFileSync(join(cwd, 'Other.uproject'), desc)
  assert.equal(execute('add', 'unreal', cwd).status, 1)
  rmSync(join(cwd, 'Other.uproject'))
  const copied = execute('add', 'unreal', cwd)
  assert.equal(copied.status, 0, copied.stderr)
  assert.match(copied.stdout, /Enable Beacon Drift.*build Development Editor.*BeaconDriftGameMode/)
  assert.ok(existsSync(join(cwd, 'Plugins/BeaconDrift/BeaconDrift.uplugin')))
  assert.equal(readFileSync(join(cwd, 'Dock.uproject'), 'utf8'), desc)
  assert.equal(existsSync(join(cwd, 'Tests')), false)
  assert.equal(execute('add', 'unreal', cwd).status, 1)
})

test('native starter copies keep their entry points and exclude editor output', (t) => {
  const { cwd, execute } = run(t)
  for (const [engine, file] of [
    ['unreal', 'Tests/BeaconDriftTests.cpp'],
    ['unity', 'Assets/Tideglass/Crossing.cs'],
    ['godot', 'project.godot'],
  ]) {
    const made = execute('create', engine, engine)
    assert.equal(made.status, 0, made.stderr)
    assert.ok(existsSync(join(cwd, engine, file)))
    assert.equal(existsSync(join(cwd, engine, '.godot')), false)
    assert.equal(execute('create', engine, engine).status, 1)
  }
})
