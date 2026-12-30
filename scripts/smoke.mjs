import audio from './audio-check.mjs'
import { launch, run } from '../skills/game-qa/scripts/play.mjs'
import flight from '../skills/game-qa/assets/flight.mjs'
import course from '../skills/browser-game/assets/starter/tests/course.mjs'
import controls from '../skills/browser-game/assets/starter/tests/controls.mjs'
import assert from 'node:assert/strict'

const browser = await launch()
const sky = 'skills/game-2d/assets/starter',
  trail = 'skills/browser-game/assets/starter/site'
const check = async (name, options) => {
  const report = await run({ browser, out: 'qa/' + name, ...options })
  console.log(name, report.checks, report.frames ?? '')
}
try {
  await check('sky', {
    target: sky,
    scenario: flight,
    width: 960,
    height: 540,
    query: 'test=1&manual=1',
  })
  console.log('impact', await audio(browser))
  await check('sky-drag', {
    target: sky,
    phone: true,
    width: 320,
    height: 568,
    query: 'test=1&manual=1',
    scenario: flight,
  })
  await check('sky-phone', {
    target: sky,
    phone: true,
    query: 'test=1',
    scenario: async ({ page, shot, measure }) => {
      await page.tap('#action')
      await page.waitForFunction(() => window.gameState().tick > 1)
      await page.touchscreen.tap(190, 320)
      const frames = await measure(1.5)
      await shot('flight')
      await page.tap('#pause')
      assert.equal(await page.evaluate(() => gameState().mode), 'paused')
      return { tapToPlay: true, frames }
    },
  })
  await check('trail-live', {
    target: trail,
    width: 960,
    height: 540,
    scenario: async ({ page, shot, measure }) => {
      await page.waitForFunction(() => window.READY, null, { timeout: 60000 })
      const readyMs = await page.evaluate(() => performance.now())
      await page.click('#go')
      await page.keyboard.down('w')
      await page.waitForFunction(() => Number(document.querySelector('.speed b').textContent) > 3)
      const frames = await measure(2)
      await page.keyboard.up('w')
      await page.keyboard.press('Escape')
      assert.equal(await page.textContent('#go'), 'Resume')
      await shot('pause')
      await page.click('#go')
      assert.equal(await page.isVisible('#hud'), true)
      return { readyMs, frames }
    },
  })
  await check('trail', { target: trail, query: 'bot=1&man=1', scenario: course })
  for (const phone of [false, true])
    await check(phone ? 'trail-phone' : 'trail-keys', {
      target: trail,
      query: 'man=1',
      phone,
      scenario: controls,
    })
} finally {
  await browser.close()
}
