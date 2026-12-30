import { createRequire } from 'node:module'
import { resolve, join } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { serve } from './serve.mjs'

function loadDriver() {
  for (const source of [resolve('package.json'), import.meta.url]) {
    try {
      return createRequire(source)('playwright').chromium
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error
    }
  }
  throw new Error('Install playwright in the game project and run this from its root.')
}

export async function launch(channel = process.env.GAME_BROWSER) {
  const chromium = loadDriver()
  const options = { headless: true }
  if (channel) return chromium.launch({ ...options, channel })
  try {
    return await chromium.launch(options)
  } catch (error) {
    if (!error.message.includes("Executable doesn't exist")) throw error
    return chromium.launch({ ...options, channel: 'chrome' })
  }
}

export function summary(intervals) {
  const sorted = [...intervals].sort((a, b) => a - b)
  const percentile = (q) =>
    sorted.length ? Number(sorted[Math.ceil(q * sorted.length) - 1].toFixed(2)) : null
  return {
    samples: sorted.length,
    medianMs: percentile(0.5),
    p95Ms: percentile(0.95),
    maxMs: percentile(1),
  }
}

export async function run({
  target,
  browser,
  scenario,
  phone = false,
  width = phone ? 390 : 1280,
  height = phone ? 844 : 720,
  out = 'qa',
  sample = 0,
  slow = 1,
  query = '',
}) {
  if (
    ![width, height].every((v) => Number.isInteger(v) && v > 0) ||
    !(sample >= 0 && sample <= 60) ||
    !(slow >= 1 && slow <= 20)
  )
    throw new Error('Expected positive integer dimensions, 0–60 seconds and CPU slowdown 1–20')
  await mkdir(out, { recursive: true })
  const server = /^https?:\/\//i.test(target) ? null : await serve(target)
  let page
  const report = {
    width,
    height,
    phone,
    cpuSlowdown: slow,
    errors: [],
    captures: [],
    checks: [],
    browser: browser.version(),
  }
  try {
    const url = new URL(server?.url || target)
    if (query) for (const [k, v] of new URLSearchParams(query)) url.searchParams.set(k, v)
    page = await browser.newPage({
      viewport: { width, height },
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: 1,
    })
    page.setDefaultTimeout(15000)
    if (slow > 1) {
      const session = await page.context().newCDPSession(page)
      await session.send('Emulation.setCPUThrottlingRate', { rate: slow })
    }
    await page.addInitScript(() => {
      // Automated sessions should never capture the user's physical mouse.
      Element.prototype.requestPointerLock = () => Promise.resolve()
    })
    const issues = report.errors
    page.on('pageerror', (e) => issues.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    page.on('requestfailed', (r) => issues.push(r.failure()?.errorText + ' ' + r.url().split('?')[0]))
    page.on('response', (r) => {
      if (r.status() >= 400) issues.push(r.status() + ' ' + r.url().split('?')[0])
    })
    const shot = async (name) => {
      if (!/^[a-zA-Z0-9_-]+$/.test(name)) throw new Error('Use a plain screenshot name')
      await page.screenshot({ path: join(out, name + '.png') })
      report.captures.push(name + '.png')
    }
    const measure = async (seconds) => {
      if (!(seconds > 0 && seconds <= 60)) throw new Error('Expected a 0–60 second sample')
      const frames = await page.evaluate(
        (ms) =>
          new Promise((done, reject) => {
            const samples = []
            let start, last
            const timer = setTimeout(() => reject(new Error('No animation frames')), ms + 15000)
            function collect(t) {
              if (start === undefined) start = t
              if (last !== undefined) samples.push(t - last)
              last = t
              if (t - start < ms) requestAnimationFrame(collect)
              else {
                clearTimeout(timer)
                done(samples)
              }
            }
            requestAnimationFrame(collect)
          }),
        seconds * 1000,
      )
      return summary(frames)
    }
    const before = Date.now()
    await page.goto(url.href, { waitUntil: 'load', timeout: 60000 })
    report.loadMs = Date.now() - before
    if (scenario) report.checks = (await scenario({ page, shot, measure, phone })) ?? []
    // Keep explicit readiness in game scenarios. A URL alone only proves a page loaded.
    if (sample) report.frames = await measure(sample)
    if (!report.captures.length) await shot('page')
    report.transfer = await page.evaluate(() => {
      const entries = ['navigation', 'resource'].flatMap((t) => performance.getEntriesByType(t))
      return { entries: entries.length, observedBytes: entries.reduce((n, e) => n + e.transferSize, 0) }
    })
    if (issues.length) throw new Error(issues.join('\n'))
    return report
  } catch (error) {
    report.failure = error.message
    if (page) await page.screenshot({ path: join(out, 'failure.png'), timeout: 3000 }).catch(() => {})
    throw error
  } finally {
    try {
      await page?.close()
    } finally {
      await server?.close()
      await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n')
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      phone: { type: 'boolean' },
      ...Object.fromEntries(
        ['out', 'width', 'height', 'sample', 'slow', 'scenario', 'query', 'channel'].map((k) => [
          k,
          { type: 'string' },
        ]),
      ),
    },
  })
  if (positionals.length !== 1)
    throw new Error(
      'Usage: node play.mjs URL_OR_FOLDER [--scenario local.mjs] [--out qa] [--phone] [--sample 4] [--slow 4]',
    )
  for (const k of ['width', 'height', 'sample', 'slow']) if (k in values) values[k] = Number(values[k])
  if (values.scenario) {
    values.scenario = (await import(pathToFileURL(resolve(values.scenario)).href)).default
    if (typeof values.scenario !== 'function')
      throw new Error('The scenario needs a default function export')
  }
  const browser = await launch(values.channel)
  try {
    console.log(JSON.stringify(await run({ ...values, browser, target: positionals[0] }), null, 2))
  } finally {
    await browser.close()
  }
}
