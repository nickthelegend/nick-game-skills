import assert from 'node:assert/strict'

// Use --query man=1 without the pilot. Test human controls separately.
export default async function controls({ page, phone, shot }) {
  await page.waitForFunction(() => window.READY, null, { timeout: 60000 })
  const advance = (frames) =>
    page.evaluate((n) => {
      for (let i = 0; i < n; i++) G.step(1 / 60, i === n - 1)
      return { s: G.r.s, t: G.r.t, time: G.ride.time, mode: G.mode, jump: G.ride.keys.jump }
    }, frames)
  await shot('title')
  await page.click('#mute')
  assert.equal(await page.getAttribute('#mute', 'aria-pressed'), 'true')
  if (phone) await page.tap('#go')
  else await page.click('#go')
  if (!phone) await page.keyboard.down('w')
  const moving = await advance(90)
  assert.ok(moving.s > 9)
  if (phone) {
    const box = await page.locator('[data-code=KeyD]').boundingBox()
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + 20, y: box.y + 20 }],
    })
    assert.ok((await advance(25)).t > moving.t)
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.tap('#pause')
  } else {
    await page.keyboard.down('d')
    assert.ok((await advance(25)).t > moving.t)
    await page.keyboard.up('d')
    await page.keyboard.up('w')
    await page.keyboard.press('Escape')
  }
  const paused = await advance(1)
  assert.equal(paused.mode, 'pause')
  assert.deepEqual(await advance(10), paused)
  await page.click('#go')
  const resumed = await advance(20)
  assert.ok(resumed.time > paused.time)
  await shot('riding')
  return { moving, paused, resumed }
}
