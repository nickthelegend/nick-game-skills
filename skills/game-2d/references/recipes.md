# 2D recipes

## Pick a renderer and one clock

| Situation | Start here | Integration check |
|---|---|---|
| Small procedural scene, puzzle or custom drawing | Canvas 2D. Cache expensive artwork on a separate surface when the view changes. Draw only active entities and the visible crop. | Change canvas size once, restore the transform, then compare pointer and drawing coordinates at the four corners. |
| Many animated sprites, masks or GPU filters | PixiJS. For v8, construct the application, await initialization and mount its canvas. Use the ticker's `deltaMS` as milliseconds. [Application](https://pixijs.com/8.x/guides/components/application) · [Ticker](https://pixijs.com/8.x/guides/components/ticker) | Retain sprites between frames. Replace textures or transforms as needed. Remove ticker callbacks and release owned resources when leaving. |
| Tile maps, scene management, arcade contacts | Phaser. Load the level in a scene. Register solid colliders once, then use overlaps for nonblocking triggers. Disable collected items immediately. [Scenes](https://phaser.io/oss/docs/phaser/concepts/scenes) · [Arcade Physics](https://phaser.io/oss/docs/phaser/concepts/physics/arcade) | Keep interactive pause controls in a live overlay. Dispose external listeners on shutdown, rebuild state on restart and test a second round. |

Use an existing engine's clock where available. A second animation loop can double movement or keep a paused level running. Confirm the installed version before adapting API examples. For instance, a PixiJS v8 adapter for a fixed 60 Hz custom simulation could look like this in a module project with `pixi.js` installed.

```js
import { Application } from 'pixi.js'

export async function mount(host, step, draw) {
  const app = new Application()
  await app.init({ resizeTo: host })
  host.append(app.canvas)
  let debt = 0
  const update = ticker => {
    debt += Math.min(100, ticker.deltaMS) * 0.06
    while (debt >= 1) {
      step()
      debt--
    }
    draw(app.stage, debt)
  }
  app.ticker.add(update)
  return () => {
    app.ticker.remove(update)
    app.destroy(true, { children: true })
  }
}
```

Here `draw` updates retained objects. The ticker renders the stage. Reset debt after pauses and clear buffered actions on focus loss. When physics is engine-owned, issue intent to bodies and leave advancement to the physics engine.

## Make the decisive move fair

### Side-scroller or flying game

Work backwards from the steepest gate change. In Skylark, the ship cruises at 4 world units per tick vertically. A 180-unit shift takes at least 45 ticks. Add reaction time, acceleration, braking and time to clear the preceding gate. The stock gates are 115 ticks apart. Simulate steering with actual held inputs and see whether a slightly late turn still works. For a mobile layout, budget horizontal preview distance too. At 2.4 units per tick, an object first visible 240 units ahead gives 100 ticks of warning before its center passes the ship.

### Platformer

Pick the apex height `h` and time `t`, with positive Y pointing down. Start with gravity `2h/t²` and launch velocity `-2h/t`. For 72 px in 0.30 s that gives 1,600 px/s² and -480 px/s. At 220 px/s the theoretical level-ground range is 132 px. Give the first gap a comfortable margin, then measure the actual discrete-step result. Buffer a brief early press, allow a short grace interval after leaving a ledge, and consume both on jump. Test holding the key through touchdown, hitting a low ceiling and stepping off a moving platform.

### Top-down action

Clamp movement vector length to one to prevent diagonal speed boosts. Track one pointer ID per virtual stick. Clear each stick independently on release, cancel or lost capture. Use a visible aim line when precise shots matter. If a projectile travels farther than the thinnest target in a tick, sweep the old-to-new segment against a shape expanded by the projectile radius. Resolve the earliest valid hit, including moving-target relative velocity.

### Board puzzle

Represent each turn as `apply(board, move) → nextBoard` and keep animation out of move legality. For reversible puzzles, generate from a solved board with legal scrambles, reject immediate reversals and replay the inverse sequence. For irreversible moves such as pushing crates, use a solver or hand-authored solution fixtures. Reject already-solved starts. Test undo across a chain reaction and restart while pieces are moving.

## Use a deliberate visual language

- **Pixel art.** Draw to one low-resolution surface, e.g. 320 × 180. Snap the camera-relative draw position at the end of the transform. Keep physics fractional. Disable [image smoothing](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled) for scaled sprites, apply `image-rendering: pixelated` to the displayed canvas and fit integer multiples where possible. Check tile seams during a slow pan.
- **Painted or cut-paper.** Choose one light direction, a muted far layer, a quieter midground behind play and a bold outline reserved for interactive shapes. Bake static brushwork, preserve a clean collision silhouette and use a small number of independently scrolling planes. On reduced motion keep hazard travel and remove decorative drift.
- **Detailed side-view simulation.** Establish a pixels-per-meter scale for contacts, suspension and scenery. Pin a wheel, foot or keel to the same surface the simulation samples. Project a contact shadow along that surface. Compare frames at takeoff, lowest clearance and landing for sliding and penetration.
- **Stylized sprites.** Place a consistent anchor on every frame, e.g. the planted foot. Draw a debug dot there while advancing a cycle frame by frame. Switch direction around the anchor. Keep atlas padding and transparent margins out of collision boxes.

For any style, compare quiet and busy screenshots at actual display size. Cover the score and ask what to pursue, what to avoid and where the player can go next. If the answer vanishes when effects are muted, fix the silhouettes and spacing first.
