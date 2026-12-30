// Copy only distributable files. No package manager, account access or updates in place.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const skills = join(root, 'skills')
const names = readdirSync(skills, { withFileTypes: true })
  .filter((e) => e.isDirectory() && existsSync(join(skills, e.name, 'SKILL.md')))
  .map((e) => e.name)
const [command, target, ...selection] = process.argv.slice(2)
const usage = [
  'node scripts/setup.mjs install codex|claude|DIRECTORY [skill-name ...]',
  'node scripts/setup.mjs create 2d|3d NEW_FOLDER',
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
      !['node_modules', 'qa', 'dist', '.git', '.DS_Store', '__pycache__'].includes(basename(p)) &&
      !basename(p).startsWith('.env'),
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
  } else if (command === 'create' && ['2d', '3d'].includes(target) && selection.length === 1) {
    const dest = resolve(selection[0])
    const source = join(skills, target === '2d' ? 'game-2d' : 'browser-game', 'assets', 'starter')
    copy(source, dest)
    console.log(
      'From that directory run npm test, then serve ' + (target === '2d' ? '.' : 'site') + ' over HTTP.',
    )
  } else throw Error(usage)
}
try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
