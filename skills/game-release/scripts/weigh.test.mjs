import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { weigh } from './weigh.mjs'

function site(t, files) {
  const root = mkdtempSync(join(tmpdir(), 'release-check-'))
  t.after(() => rmSync(root, { recursive:true, force:true }))
  for (const [name,data] of Object.entries(files)) {
    const file = join(root, name)
    mkdirSync(dirname(file), {recursive:true})
    writeFileSync(file, data)
  }
  return root
}

test('totals match real sizes, nested public URLs resolve and queries are discarded', async t => {
  const files = {
    'index.html':'<link rel="stylesheet" href="/play/css/main.css?v=2"><script src="js/a.js"></script>',
    'css/main.css':'@import url("./extra.css");a{background:url("../art%20one.svg#id")}',
    'css/extra.css':'b{color:blue}',
    'js/a.js':'import "./b.js"; import "three"; new URL("../maps.gltf", import.meta.url)',
    'js/b.js':'export default 4',
    'art one.svg':'<svg/>',
    'maps.gltf':'{"buffers":[{"uri":"scene.bin"}],"images":[{"uri":"data:image/png;base64,AA=="}]}',
    'scene.bin':Buffer.alloc(110000, 1)
  }
  const root = site(t, files)
  const result = await weigh(root, { base:'/play/', required:['scene.bin'] })
  assert.deepEqual(result.errors, [])
  assert.equal(result.files[0].name, 'scene.bin')
  assert.equal(result.bytes, Object.values(files).reduce((n,b)=>n+Buffer.byteLength(b),0))
  assert.equal(result.gzipBytes, Object.values(files).reduce((n,b)=>n+gzipSync(b).length,0))
})

test('checks exact case, literal imports, glTF sidecars, subpaths and explicit dynamic files', async t => {
  const root = site(t, {
    'index.html':'<script src="main.js"></script><img src="/hero.png"><img src="https://example.org/a.png"><img src="Rock.png">',
    'rock.png':'sample', 'hero.png':'sample',
    'main.js':'import("./absent.js"); new URL("shadow.wasm", import.meta.url)',
    'level.gltf':'{"images":[{"uri":"mist.png"}]}'
  })
  const result = await weigh(root, {base:'/play/', required:['music.ogg']})
  const text = result.errors.join('\n')
  for (const name of ['Rock.png','hero.png','absent.js','shadow.wasm','mist.png','music.ogg']) assert.ok(text.includes(name), text)
  assert.equal(result.errors.length,6)
})

test('signals mislabeled HTML, missing entry, binary signatures and unintended inputs', async t => {
  const root = site(t, {
    'startup.js':'<!doctype html><title>Missing</title>', 'other.wasm':'response',
    'room.glb':'<html>', '.env.local':'sample', 'js/app.js.map':'{}'
  })
  const result = await weigh(root)
  for (const name of ['index.html','startup.js','other.wasm','room.glb','.env.local'])
    assert.ok(result.errors.some(e=>e.includes(name)))
  assert.equal(result.warnings.length,1)
})

test('CLI distinguishes budget failures from invalid options and writes parseable JSON', t => {
  const root = site(t, {'index.html':'<p>Jump!</p>', 'ship.wasm':'\0asm'})
  const cli = fileURLToPath(new URL('./weigh.mjs', import.meta.url))
  const run = (...args) => spawnSync(process.execPath, [cli,root,'--json',...args], {encoding:'utf8'})
  assert.equal(run('--require','ship.wasm').status,0)
  const small = run('--max-mib','0.00001','--max-file-mib','0.00001')
  assert.equal(small.status,1)
  assert.equal(JSON.parse(small.stdout).errors.length,2)
  assert.equal(run('--max-file-mib','-1').status,2)
  assert.equal(run('--base','broken').status,2)
})
