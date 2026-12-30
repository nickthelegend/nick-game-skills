# First input and frame pacing

Set a target display, device and scene. A 60 Hz frame has 16.67 ms for all work. A 30 Hz target has 33.33 ms. Separate cold navigation, first visible frame, first accepted input and uninterrupted play. Record the renderer and whether the run is headless or hardware accelerated.

## Cold start

- Request the entry modules, first-view terrain, actor and controls early. Stage small textures first, stream upgrades nearest first. Defer distant scenery, optional crash systems and ambience until needed. Always have an immediate fallback if a deferred system misses its first event.
- Use a worker for long procedural generation or decoding. Limit upload work per frame, measure the cost of generating mipmaps, and retain data needed for context restoration. Track decoded texture memory separately from download size.
- Warm the real first scene with [renderer.compileAsync](https://threejs.org/docs/pages/WebGLRenderer.html#compileAsync) and exercise shadow and post effects behind the menu. Record the first new material after the first corner too.
- Give loading a truthful state and a useful failure message. Test a missing model and an offline optional audio file. Keep the retry path bounded and prevent duplicate scenes.

## Diagnose before downscaling

| Experiment, same camera and input | Result | Next change |
|---|---|---|
| Halve scene resolution, keep UI native | Frame time falls substantially | Compare shading, overdraw, shadow or post effects individually. |
| Lower resolution without improvement | CPU, draw submission or other bottleneck possible | Trace generation, visibility lists, allocations, physics and draw counts. |
| Frame spike only on first encounter | Compile, decode or upload is a candidate | Mark resource readiness and move that specific work earlier. |
| Slower after repeated retries | Old listeners, voices or GPU resources may survive | Compare counts across restarts, then dispose at scene boundaries. |

Use `performance.now()` around simulation and submission as a CPU estimate. Where available, read asynchronous GPU timers later, discarding disjoint results. Synchronous readback inside ordinary gameplay can cause a stall. The starter's small loading benchmark uses readback only during startup.

Compare median, p95, worst interval and sample count over a repeatable busy stretch. Use a moving window and cooldown to avoid oscillation. Lower one expensive feature at a time. Keep HUD text at display resolution. Test the next higher setting in a quiet scene. Skip hidden-tab intervals. A throttled CPU test does not reproduce a low-end GPU.
