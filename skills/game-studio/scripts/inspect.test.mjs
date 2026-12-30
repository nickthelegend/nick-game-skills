import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { inspect } from './inspect.mjs'

function fixture(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'game project '))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), contents)
  }
  return dir
}

test('Unity project keeps direct dependencies separate from the active pipeline and enabled scenes', (t) => {
  const path = fixture(t, {
    'ProjectSettings/ProjectVersion.txt':
      'm_EditorVersion: 6000.0.22f1\r\nm_EditorVersionWithRevision: hidden',
    'Packages/manifest.json':
      '\ufeff{"dependencies":{"com.unity.inputsystem":"1.5.1","com.unity.render-pipelines.universal":"17","private":"local"}}',
    'ProjectSettings/EditorBuildSettings.asset':
      '  - enabled: 0\n    path: Assets/Draft.unity\n  - enabled: 1\n    path: Assets/Safe Harbor.unity\n',
  })
  const [p] = inspect(path).projects
  assert.equal(p.version, '6000.0.22f1')
  assert.deepEqual(p.enabledGlobalScenes, ['Assets/Safe Harbor.unity'])
  assert.deepEqual(p.directPackages, ['com.unity.inputsystem', 'com.unity.render-pipelines.universal'])
  assert.equal(p.skill, 'unity-game')
})

test('Unreal project reports the actual runtime map and only explicitly enabled plugins', (t) => {
  const path = fixture(t, {
    'Flight.uproject':
      '{"EngineAssociation":"{local-id}","Modules":[{"Name":"Flight"}],"Plugins":[{"Name":"A","Enabled":false},{"Name":"B","Enabled":true}]}',
    'Config/DefaultEngine.ini':
      '[/Script/EngineSettings.GameMapsSettings]\r\nGameDefaultMap="/Game/Dock.Dock"\r\nEditorStartupMap=/Game/WIP.WIP\r\n[Other]\r\nGameDefaultMap=Ignore',
  })
  const [p] = inspect(path).projects
  assert.equal(p.skill, 'unreal-game')
  assert.equal(p.gameMap, '/Game/Dock.Dock')
  assert.deepEqual(p.explicitPlugins, ['B'])
  assert.equal(p.engineAssociation, '{local-id}')
  assert.deepEqual(p.modules, ['Flight'])
})

test('Godot UID scene paths are preserved and export option values stay private', (t) => {
  const path = fixture(t, {
    'project.godot':
      '[application]\nrun/main_scene="uid://abc"\n[rendering]\nrenderer/rendering_method="gl_compatibility"',
    'export_presets.cfg': '[preset.0]\nname="Desktop"\n[preset.0.options]\nname="ignored"',
  })
  const [p] = inspect(path).projects
  assert.equal(p.mainScene, 'uid://abc')
  assert.deepEqual(p.exportPresets, ['Desktop'])
  assert.equal(p.renderer, 'gl_compatibility')
})

test('a mixed root does not silently choose a target or print package commands', (t) => {
  const path = fixture(t, {
    'Town.uproject': '{}',
    'package.json': '{"scripts":{"test":"hidden"},"dependencies":{"phaser":"3"}}',
  })
  const report = inspect(path)
  assert.deepEqual(
    report.projects.map((p) => p.skill),
    ['unreal-game', 'game-2d'],
  )
  assert.equal(report.notes.length, 1)
  assert.equal(JSON.stringify(report).includes('hidden'), false)
  assert.deepEqual(readdirSync(path).sort(), ['Town.uproject', 'package.json'])
})

test('malformed manifests report uncertainty, and a canvas alone is ambiguous', (t) => {
  const path = fixture(t, { 'package.json': 'broken', 'index.html': '<canvas></canvas>' })
  const report = inspect(path)
  assert.equal(report.projects[0].skill, 'game-studio')
  assert.equal(report.notes.length, 1)
  assert.equal(inspect(fixture(t, {})).projects.length, 0)
})
