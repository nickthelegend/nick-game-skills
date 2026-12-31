// A read-only survey of one *project root*. Never evaluate project code or run a package script.
import { existsSync, readFileSync, readdirSync, lstatSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

function setting(text, key) {
  const value = text.split(/\r?\n/).find((line) => line.trim().startsWith(key + ':'))
  return value?.slice(value.indexOf(':') + 1).trim() || null
}

// Only simple scalar keys from the requested section, not engine config inheritance.
function section(text, wanted) {
  let active = false
  const values = new Map()
  for (const line of text.split(/\r?\n/)) {
    const token = line.trim()
    if (token.startsWith('[')) active = token.toLowerCase() === '[' + wanted.toLowerCase() + ']'
    else if (active && !/^[;#]/.test(token) && token.includes('=')) {
      const split = token.indexOf('=')
      values.set(
        token.slice(0, split).trim().toLowerCase(),
        token
          .slice(split + 1)
          .trim()
          .replace(/^"|"$/g, ''),
      )
    }
  }
  return (key) => values.get(key.toLowerCase()) || null
}

export function inspect(folder) {
  const root = resolve(folder)
  const entries = readdirSync(root, { withFileTypes: true })
  const projects = [],
    notes = []
  // All config paths below are constants or direct children. Treat paths read from
  // manifests only as data. Never read arbitrary referenced assets or run hooks.
  function read(file) {
    const path = join(root, file)
    if (!existsSync(path)) return ''
    const meta = lstatSync(path)
    if (!meta.isFile() || meta.size > 4 * 1024 * 1024) {
      notes.push('Skipped non-file or oversized metadata in ' + file)
      return ''
    }
    const data = readFileSync(path)
    return data.toString(data[0] === 255 && data[1] === 254 ? 'utf16le' : 'utf8').replace(/^\uFEFF/, '')
  }
  function json(file) {
    try {
      const obj = JSON.parse(read(file))
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
    } catch {}
    notes.push('Could not parse ' + file + ' as a JSON object')
    return {}
  }
  const has = (file) => existsSync(join(root, file))
  const versionFile = 'ProjectSettings/ProjectVersion.txt'
  if (has(versionFile) || (has('Assets') && has('ProjectSettings') && has('Packages/manifest.json'))) {
    const version = setting(read(versionFile), 'm_EditorVersion')
    const manifest = has('Packages/manifest.json') ? json('Packages/manifest.json') : {}
    const deps = Object.keys(manifest.dependencies ?? {}).filter((name) =>
      /^com\.unity\.(?:render-pipelines\.|inputsystem|cinemachine|test-framework|netcode\.|addressables|ai\.navigation|entities|timeline)/.test(
        name,
      ),
    )
    const sceneText = read('ProjectSettings/EditorBuildSettings.asset')
    const scenes = [...sceneText.matchAll(/^\s*-\s*enabled:\s*1\s*\r?\n\s*path:\s*(.+)$/gm)].map((m) =>
      m[1].trim(),
    )
    projects.push({
      engine: 'Unity',
      skill: 'unity-game',
      version,
      directPackages: deps,
      enabledGlobalScenes: scenes,
      next: [
        'Match ProjectVersion.txt before opening a writable copy. Check the active build profile and the scene list.',
        'Confirm the active quality override and graphics pipeline in the Editor. Installed packages alone cannot identify the active pipeline.',
      ],
    })
    if (!version)
      notes.push('Unity version unresolved. Inspect the pinned editor and any CI configuration.')
  }
  for (const entry of entries.filter((e) => e.isFile() && /\.uproject$/i.test(e.name))) {
    const descriptor = json(entry.name)
    const maps = section(read('Config/DefaultEngine.ini'), '/Script/EngineSettings.GameMapsSettings')
    const names = (key, pred) =>
      Array.isArray(descriptor[key])
        ? descriptor[key].filter((e) => typeof e?.Name === 'string' && pred(e)).map((e) => e.Name)
        : []
    const modules = names('Modules', () => true)
    const enabled = names('Plugins', (e) => e.Enabled === true)
    const source = has('Source')
    projects.push({
      engine: 'Unreal',
      skill: 'unreal-game',
      descriptor: entry.name,
      engineAssociation:
        typeof descriptor.EngineAssociation === 'string' ? descriptor.EngineAssociation : null,
      modules,
      explicitPlugins: enabled,
      sourceFolder: source,
      gameMap: maps('GameDefaultMap'),
      editorMap: maps('EditorStartupMap'),
      gameMode: maps('GlobalDefaultGameMode'),
      next: [
        source || modules.length
          ? 'Find the actual game and Editor targets and check module dependencies before compiling.'
          : 'Check for a Blueprint-only project and any local plugins before introducing native code.',
        'Resolve engine association, map overrides and effective settings in the Editor. Compare a standalone launch to Play In Editor.',
      ],
    })
  }
  if (has('project.godot')) {
    const config = read('project.godot'),
      app = section(config, 'application'),
      graphics = section(config, 'rendering')
    const presets = read('export_presets.cfg')
    projects.push({
      engine: 'Godot',
      skill: 'godot-game',
      features: app('config/features'),
      mainScene: app('run/main_scene'),
      renderer: graphics('renderer/rendering_method'),
      exportPresets: [...presets.matchAll(/^\[preset\.(\d+)\]\s*$/gm)]
        .map((m) => section(presets, 'preset.' + m[1])('name'))
        .filter(Boolean),
      next: [
        'Match editor family and language support, resolve the main scene in the editor and test a clean import before export.',
      ],
    })
  }
  const pkg = has('package.json') ? json('package.json') : {}
  const deps = new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ])
  const three = ['three', '@react-three/fiber', '@babylonjs/core', 'babylonjs', 'playcanvas'].filter(
    (n) => deps.has(n),
  )
  const two = ['phaser', 'pixi.js'].filter((n) => deps.has(n))
  // LittleJS supports both dimensions. Helpers can also appear in non-game sites.
  // Only report them once an entry page or a recognized engine identifies a web project.
  const little = deps.has('littlejsengine')
  const helpers = [
    'postprocessing', 'lygia', '00gamedevs-vfx', '@dgreenheck/ez-tree', '@sparkjsdev/spark',
    '@dimforge/rapier2d', '@dimforge/rapier2d-compat', '@dimforge/rapier3d', '@dimforge/rapier3d-compat',
    'camera-controls', 'zzfx', 'animejs', 'nipplejs', 'trystero', 'vite-plugin-singlefile',
  ].filter((n) => deps.has(n))
  const entry = ['index.html', 'site/index.html'].find(has)
  const html = entry ? read(entry) : ''
  const threeMap = /<script[^>]*type=["']importmap["'][^>]*>[^<]*"three"\s*:/i.test(html)
  if (entry || two.length || three.length || little) {
    const hints = three.length || threeMap ? ['browser-game'] : []
    if (two.length) hints.push('game-2d')
    const next = [
      'Confirm which scene owns the game loop. A canvas can render either 2D or 3D. Check script definitions before running.',
    ]
    if (little || helpers.length)
      next.push('Check references/reuse.md for integration tests. Verify actual imports and locked versions before adding another library.')
    if (deps.has('lygia'))
      next.push('Review LYGIA commercial terms before using its shaders in paid work.')
    if (deps.has('vite-plugin-singlefile'))
      next.push('Test the exported HTML alone offline. Check WASM, workers, media and lazy imports.')
    projects.push({
      engine: 'Web',
      skill: hints.length === 1 ? hints[0] : 'game-studio',
      entry: entry ?? null,
      declaredLibraries: [...three, ...two, ...(little ? ['littlejsengine'] : []), ...helpers],
      threeImportMap: threeMap,
      hasCanvas: /<canvas\b/i.test(html),
      commands: ['dev', 'start', 'build', 'test', 'preview', 'smoke'].filter(
        (k) => typeof pkg.scripts?.[k] === 'string',
      ),
      next,
    })
  }
  if (has('Cargo.toml') && /^\s*(?:bevy\s*=|\[dependencies\.bevy\])/m.test(read('Cargo.toml'))) {
    projects.push({
      engine: 'Bevy',
      skill: 'game-studio',
      next: [
        'Check Cargo.lock, feature flags and the primary app target before running the Rust tests.',
      ],
    })
  }
  if (projects.length > 1)
    notes.push('Multiple candidates found. Identify the requested target before choosing an engine.')
  if (!projects.length)
    notes.push(
      'No recognized game root. Point the tool at the actual project, or choose a stack for a new game.',
    )
  return { projects, notes }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { positionals, values } = parseArgs({
      allowPositionals: true,
      options: { json: { type: 'boolean' }, help: { type: 'boolean' } },
    })
    if (values.help || positionals.length > 1) {
      console.log('Usage: node inspect.mjs [PROJECT_ROOT] [--json]')
      if (!values.help) process.exitCode = 2
    } else {
      const report = inspect(positionals[0] ?? '.')
      if (values.json) console.log(JSON.stringify(report, null, 2))
      else {
        for (const { engine, skill, next, ...facts } of report.projects) {
          console.log(engine + ' → ' + skill)
          for (const [key, value] of Object.entries(facts))
            console.log('  ' + key + ' = ' + JSON.stringify(value))
          for (const step of next) console.log('  • ' + step)
        }
        for (const note of report.notes) console.log(note)
      }
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
