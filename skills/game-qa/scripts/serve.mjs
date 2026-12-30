import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat, realpath } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  mjs: 'text/javascript',
  json: 'application/json',
  gltf: 'model/gltf+json',
  glb: 'model/gltf-binary',
  wasm: 'application/wasm',
  woff2: 'font/woff2',
  png: 'image/png',
  ico: 'image/x-icon',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  webm: 'video/webm',
  mp4: 'video/mp4',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  mp3: 'audio/mpeg',
  txt: 'text/plain',
}

// Loopback preview for a dedicated static build. Port 0 asks the OS for a free port.
export async function serve(folder, port = 0) {
  const root = await realpath(folder)
  if (!(await stat(root)).isDirectory()) throw new Error('Expected a static directory')
  const server = createServer(async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (pathname.split(/[\\/]/).some((part) => part.startsWith('.') || part.includes(':')))
        return res.writeHead(403).end()
      const target = await realpath(
        path.join(root, pathname, pathname.endsWith('/') ? 'index.html' : ''),
      )
      const rel = path.relative(root, target)
      if (rel.startsWith('..') || path.isAbsolute(rel)) return res.writeHead(403).end()
      const info = await stat(target)
      if (!info.isFile()) return res.writeHead(404).end()
      const type = types[path.extname(target).slice(1).toLowerCase()] || 'application/octet-stream'
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': info.size,
        'Cache-Control': 'no-store',
      })
      if (req.method === 'HEAD') return res.end()
      createReadStream(target)
        .on('error', () => res.destroy())
        .pipe(res)
    } catch (e) {
      res.writeHead(e.code === 'ENOENT' ? 404 : 400).end()
    }
  })
  await new Promise((ok, no) => server.once('error', no).listen(port, '127.0.0.1', ok))
  return {
    url: 'http://127.0.0.1:' + server.address().port + '/',
    close: () => new Promise((done) => server.close(done)),
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error('Usage: node serve.mjs STATIC_FOLDER [PORT]')
  console.log((await serve(process.argv[2], Number(process.argv[3] ?? 5220))).url)
}
