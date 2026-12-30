# Write a test that really plays

The runner imports a default async function with `{page, shot, measure, phone}`. Throw to fail. Return a JSON-safe result for the report. Use ordinary controls to change the game. Test-only state readers should be narrow and read-only. Restrict manual time to test mode. Score validation in a competitive game belongs outside the browser.

```js
import assert from 'node:assert/strict'
export default async function run({page,shot,measure}) {
  await page.getByRole('button',{name:'Start'}).click()
  await page.waitForFunction(()=>window.gameState?.().mode==='playing')
  const before=await page.evaluate(()=>gameState().x)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(x=>gameState().x>x+10,before)
  await page.keyboard.up('ArrowRight')
  await shot('movement')
  const frames=await measure(3)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>gameState().mode),'paused')
  return {frames}
}
```

Adapt the selector, position units, input and state names. For a turn-based puzzle, assert that a specific move changes only the expected cells, then undo and compare to the starting board. For a real-time game, a deterministic test can step a fixed count between input events. Keep the real-time pass to detect accidental stalls.

## Examples from the collection root

Run `npm ci` in the root first. Use installed Chrome or install the project's Chromium build. The course test uses the game's bot. The controls test operates without it.

```sh
node skills/game-qa/scripts/play.mjs skills/game-2d/assets/starter --query "test=1&manual=1" --width 960 --height 540 --scenario skills/game-qa/assets/flight.mjs --out qa/flight
node skills/game-qa/scripts/play.mjs skills/browser-game/assets/starter/site --query "man=1&bot=1" --scenario skills/browser-game/assets/starter/tests/course.mjs --out qa/course
node skills/game-qa/scripts/play.mjs skills/browser-game/assets/starter/site --query man=1 --phone --scenario skills/browser-game/assets/starter/tests/controls.mjs --out qa/touch
```

## Investigate slow or inconsistent runs

- Repeat the same seed and camera after warm-up. Mark timestamps for user gesture, accepted action, first shown frame and shader or asset work. Avoid captures during the measured interval.
- [stats.js](https://github.com/mrdoob/stats.js) is a quick overlay. Instrument the game's own tick and draw counters for comparisons. A cap of 30 distinct game frames on a 60 Hz display can still produce 60 callbacks.
- Sample at the busiest bend or largest enemy wave. Compare full and reduced render size with identical simulation. Then reduce object count without changing resolution. The more effective change helps direct profiling.
- [detect-gpu](https://github.com/pmndrs/detect-gpu) can inform startup quality. Handle missing benchmark data and offline loads. A device classification cannot stand in for measurements on this game.
- Compare object, listener and audio voice counts after several retries. Include a stopped or muted scene and verify timers and sounds do not leak into the next run.
