---
name: game-release
description: Package, measure, verify and optionally publish a static browser game. Use for Vite or plain HTML release builds, asset size budgets, missing runtime files, wrong response types, subpath hosting and Cloudflare Wrangler rollouts or rollback.
---

# Release a browser game

Separate local preparation from publication. Build and verify locally for packaging or readiness requests. Upload a preview, publish to production, or roll back only within the user's authorized target and scope. Keep the existing host and delivery workflow when specified.

## Assemble the exact public folder

1. Identify the production entry, output directory, URL prefix, target devices, hosting limits and any existing CI deployment. Check whether a push triggers publication. Keep QA captures, source art, credentials and development files outside the public folder.
2. **Vite.** Use the project's package manager, lockfile and build script. With npm and a matching lockfile, use `npm ci` in a clean build checkout, then `npm run build`. Check `build.outDir` (normally `dist`). For a prefix like `/games/sky/` use that [public base](https://vite.dev/guide/build.html#public-base-path) in the build. Resolve runtime paths against `import.meta.env.BASE_URL` or import the asset. [Preview the built game locally](https://vite.dev/guide/static-deploy.html) with `npm run preview` when configured.
3. **Plain HTML.** Stage `index.html` and its runtime dependencies together, preserving paths and case. Include decoder binaries, worker scripts, atlases, fonts, sounds and sidecar files referenced only after play begins. For the ride starter stage `site/`. For a starter mixing tests and web assets, copy the web files into a clean directory. Serve over HTTP.
4. Record source, author, license, edits and required credit per model, texture, sound, font and library. Include the associated notices in the distribution. Replace assets with unclear redistribution rights before sharing. Keep a copy of the tested build and its revision for recovery.

## Check size and completeness

Run the [local checker](scripts/weigh.mjs) with Node. Examples use paths from the toolkit root. Substitute the actual build directory. The second command illustrates an optional budget, mount prefix and dynamically loaded files.

```sh
node skills/game-release/scripts/weigh.mjs dist
node skills/game-release/scripts/weigh.mjs dist --base /games/sky/ --max-mib 36 --max-file-mib 25 --require physics.wasm --require levels/final.glb --json
```

- Read the largest files first. Both limits apply to **raw** bytes. The gzip total estimates compressing every file separately. Measure the cold transfer to first playable input in the browser, including startup shaders and decoders. Defer later levels before cutting detail from the first scene.
- The scan checks exact case, the entry page, literal HTML/CSS paths, common relative module imports, glTF sidecars, selected binary signatures and HTML masquerading as assets. Repeat `--require` with exact build-relative filenames for lazy assets.
- The scan uses patterns. It skips external URLs and link parsing above 8 MiB per file. Verify import maps, generated URLs, base tags, rewrites and any suspected false positives in the browser. Exit codes are `0` for no errors, `1` for findings and `2` for usage or I/O failure.

## Test what a player will receive

Open the staged build at the intended prefix. If the companion QA skill is available, run `node skills/game-qa/scripts/play.mjs dist --out qa/release` for a root-mounted site or substitute the preview URL for a nested path. A load capture alone proves only startup. Add a game scenario or play through the first input, sound unlock, pause, late resource loads, finish and restart on desktop and touch where supported.

- Inspect the actual responses with cache disabled. Check status, response body and `Content-Type`. An HTML fallback can give a missing module a misleading 200. Serve [JS modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) with a JavaScript type such as `text/javascript`, CSS as `text/css` and [streamed Wasm](https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static) as `application/wasm`. Verify models decode, workers start and audio plays after a gesture.
- Check hard refresh and a returning player with the old cache. Revalidate the entry HTML and service worker. Reserve long immutable caching for content-addressed files. Check a tab left open across deployment can still request its delayed chunks.

## Deliver or deploy

If publication is requested, follow the project's deployment process. For Cloudflare use [Workers Static Assets or existing Pages](references/cloudflare.md). Repeat the checks against the returned URL and the production domain when applicable. Report the build location or verified URL, revision, size, actual play checks, outstanding issues and recovery target if available.
