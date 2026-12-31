# Reuse 20 GitHub projects

Start with the problem the player can see. If a boat clips through a pier, reproduce the hit at top speed before changing the physics. If the boat floats above the water, check the mesh pivot and wave sampling first. A new physics package may do nothing for that second problem.

## Before adding a dependency

1. Run `node scripts/inspect.mjs /path/to/game --json` from the game-studio skill. Read the entry point and lockfile. Look for a working engine feature, local adapter, imported asset or vendored copy. Direct dependency names alone cannot tell you which systems are active.
2. Choose one row for the missing capability. Check the upstream repository, release notes, supported runtime, peer dependencies, maintenance and license for the exact revision. For npm, use `npm view PACKAGE@VERSION peerDependencies engines license` and check the resolved tree with `npm ls`. Pin the compatible revision in the project's package manager or export process.
3. Give one system ownership of each state change. Record one short input trace, the expected outcome and a baseline screenshot or timing. Keep the new component behind a small adapter. Replay with the same seed, device and camera before committing to it.
4. Keep Unreal, Unity and Godot projects native. Check their physics, camera, effects, input and level tools first. Where useful, generate art or map data offline, import it and validate scale, collision and packaging in the target engine.

## Lighting, materials and effects

| Project | Use it for | Integration check |
|---|---|---|
| [postprocessing](https://github.com/pmndrs/postprocessing) | Three.js bloom, depth of field and color grading | Share a renderer. Draw through the composer once, resize its targets, and compare the same bright frame with effects disabled. Keep the HUD sharp. |
| [LYGIA](https://github.com/patriciogonzalezvivo/lygia) | Reusable shader functions for water, light and material detail | Resolve just the required includes at build time. Check shader language, precision and licensing before adoption. |
| [00GameDevs VFX](https://github.com/00vchannel/00GameDevs-VFX-Library) | Individual Three.js effects such as impacts, lightning and magic | Trigger a burst on the event edge. Update it on the existing clock. Repeat 20 times and check that active objects and GPU allocations settle. |
| [WebGL Fluid Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) | Reference for flowing dye, smoke and screen-space trails | Isolate the render passes, cap simulation resolution and fall back to particles on slow devices. Keep buoyancy in the gameplay simulation. |

## World generation and capture

| Project | Use it for | Integration check |
|---|---|---|
| [WaveFunctionCollapse](https://github.com/mxgmn/WaveFunctionCollapse) | Generate tiled layouts from adjacency rules or examples with the .NET reference program | Save seed, tile set and rules. Check spawn clearance and reachability of objectives. Bound retries after a contradiction and keep a known playable fallback. |
| [EZ Tree](https://github.com/dgreenheck/ez-tree) | Procedural Three.js trees with related silhouettes | Generate a small family once. Reuse geometry, simplify distant crowns and align trunk colliders. Ride through the densest patch. |
| [Procedural Terrains](https://github.com/ZyFou/ProceduralTerrains) | Author terrain tiles and export meshes or height data for another engine | Import two neighbors first. Compare seam heights, horizontal units, vertical range and the line where a wheel meets the ground. |
| [Spark](https://github.com/sparkjsdev/spark) | Render authorized Gaussian splat captures with Three.js | Align a separate collision proxy to known landmarks. Test close passes, occlusion, loading time and memory. Keep a lightweight background ready. |

## Engines and source examples

| Project | Use it for | Integration check |
|---|---|---|
| [Three.js](https://github.com/mrdoob/three.js) | Direct control over a web 3D scene and camera | Resolve one copy of `three` for the app and add-ons. Match world units to a known collider and set one render loop. |
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Integrated browser scenes, asset loading, materials and inspection | Use its scene lifecycle. Check handedness with a marked model and dispose of the scene on restart. |
| [PlayCanvas](https://github.com/playcanvas/engine) | Component-based browser games with WebGPU and WebGL 2 | Give entities clear update and destruction ownership. Verify the chosen graphics backend and a supported fallback on target hardware. |
| [LittleJS](https://github.com/KilledByAPixel/LittleJS) | Compact arcade games, including pixel-art platformers | Start with its own input and update hooks. Check integer scaling, collision at corners and a full reset after losing. |
| [Q1K3](https://github.com/phoboslab/q1k3) | Study how a tiny first-person game organizes level data and rendering | Read it as a source example. Apply one technique to an original room, test sightlines and compare bundle size. Keep original art, levels and audio. |

## Game feel and controls

| Project | Use it for | Integration check |
|---|---|---|
| [Rapier](https://github.com/dimforge/rapier) | 2D or 3D rigid bodies, contact and scene queries | Choose the matching [JavaScript binding](https://rapier.rs/docs/user_guides/javascript/getting_started_js/). Await initialization before starting. Test a head-on hit, glancing hit and the fastest thin obstacle crossing. |
| [camera-controls](https://github.com/yomotsu/camera-controls) | Smooth Three.js camera moves, orbit and framing | Give one controller the camera at a time. Pass elapsed seconds, reset interpolation on teleport and verify the nearest wall never hides the player. |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | Short synthesized cues for jumps, impacts and pickups | Enable audio after a gesture. Emit once per contact, cap overlapping cues and test mute, focus loss and retry. |
| [Anime.js](https://github.com/juliangarnier/anime) | HUD transitions, menu feedback and health changes | Animate displayed values from game events. Keep actual health and hit windows in simulation. Cancel stale transitions on reset and honor reduced motion. |
| [nipplejs](https://github.com/yoannmoinet/nipplejs) | Virtual analog thumbsticks on touch screens | Apply a dead zone, clamp the vector and map to the same actions as desktop input. Clear steering on cancel, blur or rotation. Test simultaneous boost. |

## Multiplayer and packaging

| Project | Use it for | Integration check |
|---|---|---|
| [Trystero](https://github.com/dmotz/trystero) | WebRTC rooms for casual multiplayer | Document signaling dependencies. Define who settles results. Test two independent clients, late join, dropped peer, reconnect and an unavailable relay. Keep local play available when promised. |
| [vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) | Inline supported JavaScript and CSS in a Vite build | Register `viteSingleFile()` in the existing plugins. Inspect images, fonts, WASM, dynamic imports and workers. Copy only the HTML to an empty directory and test offline before claiming one-file delivery. |

## Jet-ski integration

Use the [playable brief](prompts.md#jet-ski-race). In a new npm project, check versions for `three`, `postprocessing`, `@dimforge/rapier3d-compat` and `zzfx`. The Rapier compatibility build embeds WASM. Measure its size and initialization on mobile. Use the project's normal WASM path if it already works.

1. **Water and handling.** Define one wave function in meters and simulated seconds. Sample it at bow, stern, port and starboard each fixed tick. Apply damped lift at those points and throttle along the hull. Render the same wave parameters at interpolated simulation time. Let Rapier resolve contacts before copying the hull pose to Three.js.
2. **Race rules.** Give rivals and player the same gate order and boost budget. Check the swept segment against the next gate plane, crossing direction and gate width. Record a single finish time only after the last valid gate. Key saved best times by course revision. Pause the race clock when the game pauses.
3. **Presentation.** Follow the interpolated hull with a damped chase camera. Keep spray downwind and behind the player. Trigger ZzFX from contact starts and boost edges. Reduce spray and bloom first when GPU time rises. Preserve wave contacts and gate timing.
4. **Acceptance.** Drive the fork on both routes. Test reverse crossings, a skipped gate, a boosted pier impact, interrupted touch and restart. Reload and check the leaderboard. Replay a fixed input trace at 30, 60 and 120 Hz render cadences. Compare gate order, race ticks and maximum penetration. Measure median and p95 frame intervals separately in real time with a busy wake. Record browser, hardware, viewport, quality and the worst frame.
5. **Handoff.** Open the production build from its intended subpath in a clean browser. Include controls, screenshots of the same turn before and after tuning, test results and required notices. Use a static folder or ZIP if any dependency still requires a separate file or HTTP. Keep remote publishing separate from packaging.

## Distribution checks

Record the component, exact version or commit, upstream URL, applicable license, local edits, shipped files and required notices. Check generated assets, samples and transitive dependencies separately. Keep unresolved material out of a commercial build until rights are clear.

- **LYGIA.** Its [Prosperity license](https://github.com/patriciogonzalezvivo/lygia/blob/main/LICENSE.md) limits commercial evaluation to 30 days, shared across the company. Review the [Patron and commercial terms](https://github.com/patriciogonzalezvivo/lygia#license) before using it for paid work. Keep a shader alternative if permission is unresolved.
- **Procedural Terrains.** The [core and Unity package are MIT, while the Blender extension is GPL-3.0-or-later](https://github.com/ZyFou/ProceduralTerrains#license). Identify the actual component you intend to redistribute.
- **Q1K3 and effects.** Check the [Sonant-X notice](https://github.com/phoboslab/q1k3#license) and [00GameDevs scope and notices](https://github.com/00vchannel/00GameDevs-VFX-Library/blob/main/NOTICE.md) if using code from those repositories. The toolkit's MIT license covers its own material.
