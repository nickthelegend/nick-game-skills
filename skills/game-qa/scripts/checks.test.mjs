import test from 'node:test'
import assert from 'node:assert/strict'
import { serve } from './serve.mjs'
import { summary } from './play.mjs'
import { fileURLToPath } from 'node:url'

test('frame summaries use nearest rank without dropping stalls', () => {
  const times = Array.from({ length: 20 }, (_, i) => 20 - i)
  assert.deepEqual(summary(times), { samples: 20, medianMs: 10, p95Ms: 19, maxMs: 20 })
  assert.equal(times[0], 20)
  assert.equal(summary([]).p95Ms, null)
})

test('preview serves local modules and reports missing resources', async (t) => {
  const server = await serve(fileURLToPath(new URL('.', import.meta.url)))
  t.after(server.close)
  const res = await fetch(server.url + 'play.mjs?v=1')
  assert.match(res.headers.get('Content-Type'), /javascript/)
  assert.equal(res.status, 200)
  await res.text()
  assert.equal((await fetch(server.url + 'missing.png')).status, 404)
})
