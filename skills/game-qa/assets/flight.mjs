import assert from 'node:assert/strict'

// Example for Skylark. Run with --query "test=1&manual=1".
export default async function flight({ page, shot, phone }) {
  const step = (n) => page.evaluate((n) => window.stepGame(n), n)
  await page.waitForFunction(() => window.stepGame !== undefined)
  await shot('title')
  await page.click('#action')
  await page.keyboard.down('ArrowUp')
  assert.ok((await step(12)).y < 270)
  await page.keyboard.up('ArrowUp')
  await page.keyboard.press('Escape')
  const paused = await step(0)
  assert.equal(paused.mode, 'paused')
  assert.deepEqual(await step(30), paused)
  await page.keyboard.press('p')
  assert.equal((await step(1)).mode, 'playing')
  await page.keyboard.press('r')
  const loss = await step(1500)
  assert.equal(loss.mode, 'lost')
  await shot('loss')
  await page.click('#action')
  assert.equal((await step(0)).tick, 0)
  // Resolve the course from the same build as the game, then drive real input in CSS pixels.
  const { stars, finish, x } = await page.evaluate(async () => {
    const { course, FINISH } = await import('./flight.js')
    const { measure } = await import('./art.js')
    const box = document.querySelector('#game').getBoundingClientRect()
    const view = measure(box.width, box.height)
    return {
      stars: course
        .filter((o) => o.kind === 'star')
        .map((o) => ({ tick: o.tick, y: box.top + (o.y + view.top) * view.scale })),
      finish: FINISH,
      x: box.left + box.width * 0.3,
    }
  })
  const session = phone ? await page.context().newCDPSession(page) : null
  let tick = 0
  for (const [i, star] of stars.entries()) {
    if (phone) {
      // Chrome can deliver touch moves on the next display frame. Wait for the
      // actual pointer event before advancing the game's manual clock.
      await page.evaluate(
        (event) => {
          window.inputReceived = false
          document.querySelector('#game').addEventListener(
            event,
            () => {
              window.inputReceived = true
            },
            { once: true },
          )
        },
        i ? 'pointermove' : 'pointerdown',
      )
      await session.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y: star.y }],
      })
      await page.waitForFunction(() => window.inputReceived)
    } else {
      await page.mouse.move(x, star.y)
      if (!i) await page.mouse.down()
    }
    await step(star.tick - tick)
    tick = star.tick
    if (i === 3) await shot('flight')
  }
  const win = await step(finish - tick)
  if (phone) await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  else await page.mouse.up()
  assert.equal(win.mode, 'won')
  assert.equal(win.stars, stars.length)
  assert.equal(win.lives, 3)
  await shot('win')
  await page.click('#action')
  assert.equal((await step(0)).stars, 0)
  return { loss, win, retry: true }
}
