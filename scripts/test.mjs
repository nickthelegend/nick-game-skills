import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import assert from 'node:assert/strict'

const tests = ['scripts/setup.test.mjs']
function checkLinks(path) {
  const text = readFileSync(path, 'utf8')
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const ref = m[1].split('#')[0]
    if (ref && !/^https?:/.test(ref))
      assert.ok(existsSync(join(dirname(path), decodeURIComponent(ref))), path + ' references ' + ref)
  }
}
checkLinks('README.md')
function check(dir) {
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, file.name)
    if (file.isDirectory()) {
      if (file.name !== 'node_modules') check(path)
    } else if (
      /\.test\.m?js$/.test(file.name) ||
      (/^(ride|timing)\.mjs$/.test(file.name) && dir.endsWith('tests'))
    )
      tests.push(path)
    else if (file.name.endsWith('.md')) checkLinks(path)
  }
}
for (const name of readdirSync('skills')) {
  const path = join('skills', name)
  const source = readFileSync(join(path, 'SKILL.md'), 'utf8').replaceAll('\r\n', '\n')
  assert.ok(source.startsWith('---\nname: ' + name + '\ndescription: '), name + ' skill metadata')
  assert.ok(existsSync(join(path, 'agents/openai.yaml')), name + ' UI metadata')
}
check('skills')
console.log('Skill paths, metadata and local references checked')
const result = spawnSync(process.execPath, ['--test', ...tests], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
