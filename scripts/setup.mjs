// Copy only distributable files. No package manager, account access or updates in place.
import { cpSync, existsSync, mkdirSync, readdirSync, lstatSync } from 'node:fs'
import { inspect } from '../skills/game-studio/scripts/inspect.mjs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const skills = join(root, 'skills')
const names = readdirSync(skills, { withFileTypes: true })
  .filter((e) => e.isDirectory() && existsSync(join(skills, e.name, 'SKILL.md')))
  .map((e) => e.name)
const [command, target, ...selection] = process.argv.slice(2)
const starters = {
  '2d': ['game-2d', 'Run npm test in the copy and serve the folder over HTTP.'],
  '3d': ['browser-game', 'Run npm test in the copy and serve its site/ folder over HTTP.'],
  godot: ['godot-game', 'Import project.godot into Godot 4.8 and run the main scene.'],
  unity: [
    'unity-game',
    'Open Unity 6 and use Tools > Tideglass > Create demo scene.',
    'Assets/Tideglass',
  ],
  unreal: [
    'unreal-game',
    'Enable Beacon Drift in the .uproject, regenerate project files, build Development Editor and set BeaconDriftGameMode on a dedicated map.',
    'Plugins/BeaconDrift',
  ],
}
const usage = [
  'node scripts/setup.mjs install codex|claude|DIRECTORY [skill-name ...]',
  'node scripts/setup.mjs create 2d|3d|godot|unity|unreal NEW_FOLDER',
  'node scripts/setup.mjs add unity|unreal EXISTING_PROJECT_ROOT',
  'Available skills: ' + names.join(', '),
].join('\n')

function copy(source, destination) {
  if (existsSync(destination)) throw Error('Already exists: ' + destination)
  const rel = relative(source, destination)
  if (!rel || (!rel.startsWith('..' + sep) && rel !== '..' && !/^[a-z]:/i.test(rel)))
    throw Error('Choose a destination outside the source folder.')
  mkdirSync(dirname(destination), { recursive: true })
  mkdirSync(destination)
  cpSync(source, destination, {
    recursive: true,
    force: false,
    errorOnExist: true,
    filter: (p) =>
      ![
        'node_modules',
        'qa',
        'dist',
        '.git',
        '.DS_Store',
        '__pycache__',
        '.godot',
        '.vs',
        'bin',
        'obj',
        'Library',
        'Temp',
        'Intermediate',
        'Saved',
        'Binaries',
        'DerivedDataCache',
      ].includes(basename(p)) && !basename(p).startsWith('.env'),
  })
  console.log('Created ' + destination)
}

function main() {
  if (!command || command === '--help') return console.log(usage)
  if (command === 'install' && target) {
    const parent =
      target === 'codex'
        ? join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills')
        : target === 'claude'
          ? join(homedir(), '.claude', 'skills')
          : resolve(target)
    const chosen = selection.length ? [...new Set(selection)] : names
    for (const name of chosen) {
      if (!names.includes(name)) throw Error('Unknown skill: ' + name)
      if (existsSync(join(parent, name)))
        throw Error('Existing skill, no changes made: ' + join(parent, name))
    }
    for (const name of chosen) {
      copy(join(skills, name), join(parent, name))
      cpSync(join(root, 'LICENSE'), join(parent, name, 'LICENSE'), { force: false, errorOnExist: true })
    }
  } else if (command === 'create' && Object.hasOwn(starters, target) && selection.length === 1) {
    const dest = resolve(selection[0])
    const [name, how, overlay] = starters[target]
    const source = join(skills, name, 'assets', 'starter')
    copy(source, dest)
    if (overlay)
      console.log(
        'This is a starter to merge into an existing project. Copy ' +
          overlay +
          ' into the same relative location.',
      )
    console.log(how)
  } else if (command === 'add' && ['unity', 'unreal'].includes(target) && selection.length === 1) {
    const [name, how, overlay] = starters[target]
    const dir = resolve(selection[0])
    const matches = inspect(dir).projects.filter((p) => p.skill === name)
    if (matches.length !== 1)
      throw Error('Select a project root containing exactly one ' + target + ' project.')
    const project = matches[0]
    const parent = join(dir, dirname(overlay))
    if (existsSync(parent) && !lstatSync(parent).isDirectory())
      throw Error('Expected a project directory at ' + parent)
    const destination = join(dir, overlay)
    if (target === 'unity') {
      if (!/^6000\./.test(project.version ?? '') || !existsSync(parent))
        throw Error('Select a Unity 6 project with Assets/ and a pinned editor.')
      if (existsSync(destination + '.meta'))
        throw Error('Existing Unity folder metadata found. Review it before importing.')
    } else {
      const sourceDir = join(dir, 'Source')
      if (
        !project.sourceFolder ||
        !project.modules.length ||
        !lstatSync(sourceDir).isDirectory() ||
        !readdirSync(sourceDir).some((file) => /\.Target\.cs$/i.test(file))
      )
        throw Error('Use a C++ Unreal Engine project with source, targets and modules.')
      if (/^\d+\./.test(project.engineAssociation ?? '') && !project.engineAssociation.startsWith('5.'))
        throw Error('Use an Unreal Engine 5 project.')
    }
    copy(join(skills, name, 'assets', 'starter', overlay), destination)
    console.log(how)
    console.log(
      'Project settings and existing scenes were left unchanged. See skills/' + name + '/SKILL.md.',
    )
  } else throw Error(usage)
}
try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
