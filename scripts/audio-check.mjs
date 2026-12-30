import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Exercise actual browser DSP rather than just testing that a play() call succeeded.
export default async function audio(browser) {
  const source = readFileSync(new URL('../skills/game-audio/assets/impact.mjs', import.meta.url))
  const page = await browser.newPage()
  const result = await page.evaluate(
    async (url) => {
      const { impactBus } = await import(url)
      const ctx = new OfflineAudioContext(1, 12000, 48000)
      const bus = impactBus(ctx, ctx.destination, { limit: 2 })
      const blocked = bus.hit('tile', 5)
      const suspended = ctx.suspend(0)
      const render = ctx.startRendering()
      await suspended
      // OfflineAudioContext is explicitly suspended while scheduling the test.
      const clock = { state: 'running', currentTime: 0, sampleRate: ctx.sampleRate }
      for (const name of ['createBuffer', 'createBufferSource', 'createBiquadFilter', 'createGain'])
        clock[name] = ctx[name].bind(ctx)
      const mix = impactBus(clock, ctx.destination, { limit: 2 })
      const admissions = [mix.hit('tile', 9), mix.hit('tile', 9), mix.hit('wall', 6), mix.hit('rail', 5)]
      await ctx.resume()
      const data = (await render).getChannelData(0)
      const peak = Math.max(...data.map(Math.abs))
      const tail = data.slice(7200).every((x) => x === 0)
      mix.clear()
      return { blocked, admissions, peak, tail, count: mix.count }
    },
    'data:text/javascript;base64,' + source.toString('base64'),
  )
  await page.close()
  assert.equal(result.blocked, false)
  assert.deepEqual(result.admissions, [true, false, true, false])
  assert.ok(result.peak > 0 && result.peak < 1)
  assert.equal(result.tail, true)
  assert.equal(result.count, 0)
  return result
}
