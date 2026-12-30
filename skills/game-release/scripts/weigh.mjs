#!/usr/bin/env node
// Inspect only the assembled static site. No network or game code execution.
import { createReadStream } from 'node:fs'
import { readdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { createGzip } from 'node:zlib'

const MiB = 1024 * 1024
const usage = 'node weigh.mjs FOLDER [--base /game/] [--max-mib N] [--max-file-mib N] [--require path/to/asset]... [--json]'
const origin = 'https://static.invalid'
const asMiB = bytes => (bytes / MiB).toFixed(3)

// A conservative pass over common literal URLs. Dynamic loaders need --require.
function references(ext, text) {
  const refs = []
  if (ext === '.gltf') {
    const doc = JSON.parse(text)
    for (const item of [...doc.buffers ?? [], ...doc.images ?? []]) if (item.uri) refs.push(item.uri)
  }
  if (ext === '.html') {
    text = text.replace(/<!--[\s\S]*?-->/g, '')
    for (const [tag] of text.matchAll(/<(?:script|link|img|audio|video|source|track)\b[^>]*>/gi)) {
      if (/^<link\b/i.test(tag) && !/\b(?:icon|stylesheet|preload|modulepreload|manifest)\b/i.test(tag)) continue
      for (const match of tag.matchAll(/\s(?:src|href|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi))
        refs.push((match[1] ?? match[2] ?? match[3]).replaceAll('&amp;', '&'))
    }
    for (const [,css] of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) refs.push(...references('.css',css))
    for (const [,js] of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) refs.push(...references('.js',js))
  }
  if (ext === '.css') {
    for (const m of text.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/(?:url\(\s*|@import\s+(?=['"]))(?:"([^"]+)"|'([^']+)'|([^\s)'"]+))/gi))
      refs.push(m[1] ?? m[2] ?? m[3])
  }
  if (ext === '.js' || ext === '.mjs') {
    const code = text.replace(/^\s*\/\/.*$/gm, '')
    for (const [,url] of code.matchAll(/\b(?:from|import\s*\(?)\s*['"]((?:\.{1,2}\/|\/)[^'"]+)['"]/g)) refs.push(url)
    for (const [,url] of code.matchAll(/\bnew\s+URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url\s*\)/g)) refs.push(url)
  }
  return refs
}

async function measure(path, name, report) {
  const ext = extname(name).toLowerCase()
  const scan = ['.html','.js','.mjs','.css','.gltf'].includes(ext)
  const chunks = []
  const file = { name, bytes: 0, gzipBytes: 0 }
  const source = createReadStream(path)
  const gzip = createGzip({ level: 6 })
  source.on('data', chunk => {
    file.bytes += chunk.length
    if (!chunks.length || (scan && file.bytes <= 8 * MiB)) chunks.push(chunk)
  })
  // Drain the readable side as well, including the compressor's final flush.
  await pipeline(source, gzip, async compressed => {
    for await (const chunk of compressed) file.gzipBytes += chunk.length
  })
  const header = (chunks[0] ?? Buffer.alloc(0)).toString('latin1', 0, 256)
  if (ext === '.wasm' && !header.startsWith('\x00asm')) report.errors.push(name + ' has no WebAssembly signature')
  if (ext === '.glb' && !header.startsWith('glTF')) report.errors.push(name + ' has no GLB signature')
  if (/\.(?:m?js|css|png|jpe?g|webp|ogg|mp3|json|woff2|ktx2)$/i.test(name) &&
      /^\s*<(?:!doctype\s+html|html\b)/i.test(header)) report.errors.push(name + ' contains HTML')
  if (ext === '.map') report.warnings.push('Check whether to ship source map ' + name)
  if (scan && file.bytes > 8 * MiB) report.warnings.push('Skipped link scan over 8 MiB in ' + name)
  else if (scan) {
    const text = Buffer.concat(chunks).toString('utf8')
    try {
      for (const ref of references(ext, text)) report.check(name, ref)
    } catch {
      report.errors.push('Cannot parse references in ' + name)
    }
  }
  return file
}

export async function weigh(folder, {base = '/', required = [], maxMiB, maxFileMiB} = {}) {
  if (!/^\/(?!\/)(?:[^?#\\]*\/)?$/.test(base) || new URL(base, origin).pathname !== base)
    throw Error('Use an absolute path with trailing slash, for example /game/')
  for (const n of [maxMiB,maxFileMiB])
    if (n !== undefined && !(Number.isFinite(n) && n > 0)) throw Error('MiB limits must be positive numbers')
  const files = [], errors = [], warnings = []
  const links = new Map([['index.html','entry']])
  for (const path of required) links.set(path, '--require')
  function check(from, ref) {
    if (!ref || /^(?:#|\/\/|[a-z]+:)/i.test(ref)) return
    try {
      const url = new URL(ref, origin + base + from.split('/').map(encodeURIComponent).join('/'))
      if (!url.pathname.startsWith(base)) errors.push(from + ' points outside ' + base + ' at ' + ref)
      else {
        const name = decodeURIComponent(url.pathname.slice(base.length))
        links.set(name, from)
      }
    } catch {
      errors.push(from + ' has a malformed URL')
    }
  }
  async function visit(prefix) {
    for (const entry of await readdir(join(folder,prefix), { withFileTypes: true })) {
      const name = prefix + entry.name
      if (/^(?:\.git|node_modules|\.env(?:\..*)?|\.dev\.vars(?:\..*)?)$/i.test(entry.name))
        errors.push('Remove from the public build ' + name)
      else if (entry.isDirectory()) await visit(name + '/')
      else if (entry.isFile()) {
        const file = await measure(join(folder,name), name, {check, errors, warnings})
        files.push(file)
        if (file.bytes > maxFileMiB * MiB) errors.push(name + ' exceeds ' + maxFileMiB + ' MiB')
      } else errors.push('Unsupported link or special file ' + name)
    }
  }
  await visit('')
  const byName = new Map(files.map(file => [file.name,file.bytes]))
  for (const [name,from] of links) {
    if (!byName.has(name)) errors.push(from + ' needs missing file ' + name + ' (check case)')
    else if (!byName.get(name)) errors.push(from + ' needs nonempty file ' + name)
  }
  files.sort((a,b) => b.bytes - a.bytes || a.name.localeCompare(b.name))
  const bytes = files.reduce((sum, file) => sum + file.bytes, 0)
  const gzipBytes = files.reduce((sum, file) => sum + file.gzipBytes, 0)
  if (bytes > maxMiB * MiB) errors.push('Build exceeds ' + maxMiB + ' MiB')
  return {bytes, gzipBytes, files, errors, warnings}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const {positionals,values} = parseArgs({allowPositionals:true, options:{
      base:{type:'string'}, require:{type:'string',multiple:true}, json:{type:'boolean'},
      'max-mib':{type:'string'}, 'max-file-mib':{type:'string'}, help:{type:'boolean'}
    }})
    if (values.help) console.log(usage)
    else {
      if (positionals.length !== 1) throw Error(usage)
      const report = await weigh(positionals[0], {
        base:values.base, required:values.require,
        maxMiB:values['max-mib'] === undefined ? undefined : Number(values['max-mib']),
        maxFileMiB:values['max-file-mib'] === undefined ? undefined : Number(values['max-file-mib'])
      })
      if (values.json) console.log(JSON.stringify(report,null,2))
      else {
        console.log(report.files.length,'files,',asMiB(report.bytes),'MiB raw,',asMiB(report.gzipBytes),'MiB if gzipped individually')
        for (const f of report.files.slice(0,10)) console.log(f.bytes.toString().padStart(10),f.name)
        for (const warning of report.warnings) console.warn('Warning:',warning)
        for (const error of report.errors) console.error('Error:',error)
      }
      if (report.errors.length) process.exitCode = 1
    }
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
