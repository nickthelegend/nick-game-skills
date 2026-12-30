import assert from 'node:assert/strict'

// Use with game-qa/scripts/play.mjs, --query "man=1&bot=1"
export default async function course({ page, shot }) {
  await page.waitForFunction(() => window.READY, null, { timeout: 60000 })
  await shot('menu')
  await page.click('#go')
  const rideUntil = async (distance) =>
    page.evaluate((goal) => {
      for (let i = 0; G.r.s < goal && !G.ride.done && i < 5400; i++) G.step(1 / 60, false)
      G.step(1 / 60)
      return { distance: G.r.s, seconds: G.ride.time, falls: G.ride.falls, mode: G.mode, air: G.r.air }
    }, distance)
  const jump = await rideUntil(247)
  assert.equal(jump.air, 1)
  await shot('jump')
  const finish = await rideUntil(1000)
  assert.equal(finish.mode, 'end')
  assert.equal(finish.falls, 0)
  await shot('finish')
  await page.click('#go')
  assert.equal(await page.evaluate(() => G.ride.time), 0)
  assert.equal(await page.evaluate(() => G.mode), 'play')
  return { jump, finish, replay: true }
}
