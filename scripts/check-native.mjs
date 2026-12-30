import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const [engine, ...args] = process.argv.slice(2)
const dir = mkdtempSync(join(tmpdir(), 'nick-game-check-'))
function run(exe, argv, cwd = dir) {
  const r = spawnSync(exe, argv, { cwd, stdio: 'inherit', timeout: 180000, windowsHide: true })
  if (r.error) throw r.error
  if (r.status !== 0) throw Error(exe + ' failed with ' + (r.signal || 'exit ' + r.status))
}
try {
  if (engine === 'unreal' && !args.length) {
    const tests = join(root, 'skills/unreal-game/assets/starter/Tests')
    if (process.env.GAME_CXX || process.env.GAME_EMXX) {
      // Optional single GCC/Clang-compatible compiler executable, no shell flags.
      const em = process.env.GAME_EMXX
      if (em && process.env.GAME_CXX) throw Error('Choose either GAME_CXX or GAME_EMXX.')
      const out = join(dir, em ? 'rules.js' : process.platform === 'win32' ? 'rules.exe' : 'rules')
      run(em || process.env.GAME_CXX, [
        '-std=c++17',
        '-Wall',
        '-Wextra',
        '-Werror',
        join(tests, 'BeaconDriftTests.cpp'),
        '-o',
        out,
      ])
      if (em) run(process.execPath, [out])
      else run(out, [])
    } else {
      const build = join(dir, 'build')
      run('cmake', ['-S', tests, '-B', build])
      run('cmake', ['--build', build, '--config', 'Debug'])
      run('ctest', ['-C', 'Debug', '--no-tests=error', '--output-on-failure'], build)
    }
    console.log('Beacon Drift portable C++ rules passed. Build the plugin in Unreal separately.')
  } else if (engine === 'godot' && args.length <= 1) {
    const game = join(dir, 'game')
    run(process.execPath, [join(root, 'scripts/setup.mjs'), 'create', 'godot', game])
    run(args[0] || process.env.GODOT_BIN || 'godot', [
      '--headless',
      '--path',
      game,
      '--script',
      'res://tests/check.gd',
    ])
  } else throw Error('Usage: node scripts/check-native.mjs unreal | godot [GODOT_EXECUTABLE]')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
