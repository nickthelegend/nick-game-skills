---
name: browser-game
description: Build or refine 3D games that run in the browser, especially Three.js rides, races, runners, flight or exploration. Use for WebGL terrain, believable motion, chase cameras, forests, stuttering and slow first loads. Includes a playable offline-capable downhill starter and replay tests.
---

# Browser game in 3D

Use the existing renderer when there is one. Identify the verb, the camera that proves it works, the next decision and the target device. For a new open brief, choose a specific place and a visible goal. Decide what the player can recover from. Use original characters, assets and layouts or authorized source material.

## Start from movement

For a route-based game, copy [assets/starter](assets/starter/) to a new folder. **Switchback** is an adaptation of the MIT-licensed browser-game starter by anstap. The rider and forest are procedural stand-ins. The mechanics are playable, with two jumps and a timed finish. The bundled Three.js modules run without a CDN. Preserve both license files when copying.

From the copied folder, use Node 22.13+ for tests. Serve the `site` directory over HTTP with any static server, for example Python 3.

```sh
npm test
python -m http.server 5220 --bind 127.0.0.1 --directory site
```

Open [the local ride](http://127.0.0.1:5220/). Pedal with W, brake with S, steer with A/D or the arrows, hold Space and release near a lip. R recenters during a ride, Escape pauses. Touch uses automatic pedaling and four buttons. Sound is optional on the menu. The renderer needs WebGL 2 and a working half-float render target.

| Change | Starting point |
|---|---|
| Course, bends, grades and gaps | [route.js](assets/starter/site/js/route.js) and [route design](references/route.md) |
| Acceleration, jumps, steering, recovery | [ride.js](assets/starter/site/js/ride.js), [pilot.js](assets/starter/site/js/pilot.js) |
| Input, camera, pause, quality and startup | [main.js](assets/starter/site/js/main.js) |
| Sky, rider, terrain, forest, post effects | [world.js](assets/starter/site/js/world.js), [trees.js](assets/starter/site/js/trees.js), [picture.js](assets/starter/site/js/picture.js) and [rendering guide](references/rendering.md) |
| Wind and tire layers | [foley.js](assets/starter/site/js/foley.js) |
| Startup delays, blurry motion and dropped frames | [Loading and tuning](references/performance.md) |

For free-roaming worlds, share the terrain sampler, walkable polygons and spawn points across physics, decoration and tests. Use area triggers and reachable landmarks in place of a single distance along a track. For an existing React project, keep the scene lifecycle in components and fast motion in refs or a simulation store. [React Three Fiber performance guidance](https://r3f.docs.pmnd.rs/advanced/pitfalls)

## Build and prove a run

1. Layout and controls first. Show the next choice with simple geometry. Tune turning radius, landing and braking distance at real play speed before detailed art. Check poor inputs and a safe recovery as well as a perfect run.
2. Establish camera, light and scale. Inspect the ground nearest the lens, the player silhouette and a distant landmark. Polish the recurring decision point before background decoration.
3. Add motion and sound tied to game events. Keep input and goals legible with effects muted. Warm the first view, measure the heaviest stretch and keep menus usable on a slow device.
4. Run [the pilot](assets/starter/tests/ride.mjs) and [replay checks](assets/starter/tests/timing.mjs). Update the target distances and expected consequences when changing the route. The pilot reads route data and supplies analog controls. It proves one reachable path. Test digital controls and novice recovery separately.
5. For browser automation, use `?man=1` to step the game manually and add `&bot=1` for the pilot. Wait for `window.READY`, click `#go`, advance `G.step(1/60)` and inspect `G.mode`, `G.r` and `G.ride`. These helpers are gated by the query flags. [Course](assets/starter/tests/course.mjs) and [controls](assets/starter/tests/controls.mjs) are optional Playwright scenarios compatible with the game-qa runner. Keep debug state out of competitive score submission.
6. Play at normal speed without flags. Check pointer release, tab changes, touch, resize, repeated starts, a missed landing and the finish. Measure cold start separately from frame pacing. Ship only `site/` when a static export is requested. Verify the deployed URL if publishing was authorized.
