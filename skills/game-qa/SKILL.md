---
name: game-qa
description: Playtest browser games with real inputs, repeatable Playwright scenarios and visual checks. Use to verify win, loss, restart, input, touch, loading, rendering or frame pacing and to investigate regressions and stutters.
---

# Browser game QA

Establish a repeatable failure or a short acceptance path. Record the command, build, seed, viewport, device, browser and actions. Keep an untouched player run separate from manual time and autopilot tests.

## Three useful passes

1. **Rules.** Run the project's unit and replay tests. Feed input at simulation ticks, check a transition and its consequence, then replay under different render cadences. Include a missed action or illegal move alongside an ideal run.
2. **Browser scenarios.** Wait for actual readiness. Start with a real button, key or tap. Assert a gameplay change such as velocity, score or position. Pause, prove the state stays still, resume and recover from failure. Capture the decision point and result. Check retry for retained keys and duplicate listeners.
3. **Normal speed.** Disable debug flags. Play with sound enabled after a gesture, then muted. Try focus loss, resize, a smaller viewport and a touch path. Record frame intervals over a named busy section. Use a physical device before promising hardware performance.

## Run the capture tool

Use Node 22.13+ and the project's Playwright installation. If missing in a new npm project, `npm install -D playwright` and `npx playwright install chromium` prepare the runner. You can also select installed Chrome with `--channel chrome`. The tool resolves Playwright from the current directory or its own installation. Run from the game project and substitute the installed path for `<qa>`.

```sh
node <qa>/scripts/serve.mjs dist 5220
node <qa>/scripts/play.mjs dist --out qa/load
node <qa>/scripts/play.mjs http://127.0.0.1:5220/ --scenario test/run.mjs --out qa/play
node <qa>/scripts/play.mjs dist --phone --scenario test/touch.mjs --out qa/phone
```

Pass a static directory or an HTTP(S) URL. Use a running project URL for server-dependent builds. Static folders get a temporary loopback server. The [server](scripts/serve.mjs) is for local previews only. The [runner](scripts/play.mjs) uses a fresh Chromium context, prevents pointer capture through pointer lock and fails on uncaught errors, console errors, HTTP failures, failed requests or thrown assertions. Check actual pointer lock manually.

- `--width 960 --height 540` sets the CSS viewport. `--phone` defaults to 390 × 844 and enables touch emulation.
- `--query "test=1&manual=1"` sets parameters supported by the game. `--scenario` executes a **trusted local module**. Read it first.
- `--sample 5` measures animation intervals *after* the scenario, useful for an ongoing scene. Use `measure(5)` inside the scenario for gameplay. `--slow 4` applies Chromium CPU slowdown.
- Use a fresh `--out` directory for each comparison. Files of the same name are replaced. Inspect `report.json`, captures and any `failure.png`. Keep reports local if they contain private URLs or data.

A load screenshot alone can capture a blank loader. Use [the scenario guide](references/scenarios.md) and [a working flight scenario](assets/flight.mjs). Check the scene with actual eyes. Identify the most distracting issue visible at play size, adjust it and repeat the same run. For a comparison tool see game-art-direction if installed.

## Interpret evidence

Report observed coverage, timings and limitations separately. `loadMs` ends at page load. Measure interactive readiness separately. Resource transfer sizes may miss cached and cross-origin bytes. `requestAnimationFrame` intervals measure browser cadence. Track distinct game renders and GPU time separately. Quote sample count, median, p95 and maximum. Do not combine hidden-tab stalls with steady play or benchmark two GPU-heavy scenes at once. [Playwright browsers](https://playwright.dev/docs/browsers) · [Emulation](https://playwright.dev/docs/emulation)
