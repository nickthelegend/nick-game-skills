# nick-game-skills

Nine game-making skills for **Claude Code and Codex**. Start with a one-line idea, make a playable game, then test and package it. Use the whole workflow or bring one skill into an existing project.

| Switchback · Three.js | Skylark · Canvas 2D |
| --- | --- |
| [![A rider jumps above a sunlit pine forest](docs/switchback.png)](skills/browser-game/assets/starter/) | [![An airship weaves through stars and mines over mountains at sunset](docs/skylark.png)](skills/game-2d/assets/starter/) |
| Steer through two jumps on a downhill time trial. | Collect eight stars and survive twelve gates. |

Both pictures come from the playable starters. Both games run locally without external art, sound files or a build step.

**[Prompt library](skills/game-studio/references/prompts.md)** · **[Tool guide](skills/game-studio/references/tools.md)** · **[Art styles](skills/game-art-direction/references/styles.md)** · **[Playtest recipes](skills/game-qa/references/scenarios.md)**

## Install

Use Node.js 22.13 or later. Clone the collection, then choose the installer for your agent. No npm install is needed to copy the skills.

```sh
git clone https://github.com/nickthelegend/nick-game-skills.git
cd nick-game-skills
```

| Destination | Command |
|---|---|
| Claude Code · `~/.claude/skills` | `node scripts/setup.mjs install claude` |
| Codex · `$CODEX_HOME/skills` or `~/.codex/skills` | `node scripts/setup.mjs install codex` |
| Selected skills in a project | `node scripts/setup.mjs install ../my-game/.claude/skills game-design game-qa` |

The installer copies the selected folders and license, skips dependencies and stops if a requested skill already exists. Review local changes before replacing an older copy. Open a new agent session in the game project.

## Start with a prompt

Use `/game-studio` in Claude Code or `$game-studio` in Codex. Tell the agent what a player should feel and name the target device. Add an engine or a reference if you have one.

> /game-studio Build a realistic coastal bike run in the browser. Race the last ferry at dusk. Give me a fast risky boardwalk and a slower paved road. Let me hear tires change on the planks. Test one clean run and one missed ferry, then show the fork at phone width.

> $game-studio Make a cozy pixel puzzle about a lighthouse keeper. Every step cracks the ice. Let me undo, check that every level has a solution and show me a screenshot of the hardest decision.

> $game-art-direction Keep my rules and hitboxes. Make the flooded cave feel hand-painted, with pale reflections under the boat. Compare the same bend before and after in color and grayscale.

The [prompt library](skills/game-studio/references/prompts.md) has six full briefs, ten engine exercises and focused prompts for tuning, art, audio, speed, porting and release. The [tool guide](skills/game-studio/references/tools.md) covers the 24 tools in the Down the Wall list plus five from [nick-skills](https://github.com/nickthelegend/nick-skills). Choose what fits the game.

## The skills

| Skill | What it gives you |
|---|---|
| [game-studio](skills/game-studio/SKILL.md) | The end-to-end workflow, engine choices, briefs and a shared contract for parallel work. |
| [game-design](skills/game-design/SKILL.md) | Level pacing, progression, playtest questions and a puzzle solver that finds trapped states. |
| [game-2d](skills/game-2d/SKILL.md) | Skylark, a complete Canvas game with keyboard and touch controls, plus PixiJS and Phaser recipes. |
| [browser-game](skills/browser-game/SKILL.md) | Switchback, a 3D course, rider, chase camera, forest, speed-based sound, quality scaling and automated pilot. |
| [game-art-direction](skills/game-art-direction/SKILL.md) | Realistic, stylized, painterly, vector and pixel art workflows, model preparation and an offline screenshot viewer. |
| [game-physics](skills/game-physics/SKILL.md) | Movement tuning, contact and recovery, a runnable Jolt example and guidance for Rapier and mesh queries. |
| [game-audio](skills/game-audio/SKILL.md) | Sound cue design, a Web Audio impact module, mute and resume checks, howler.js, Tone.js and ZzFX. |
| [game-qa](skills/game-qa/SKILL.md) | Local server, Playwright runner, real input scenarios, screenshots and frame interval reports. |
| [game-release](skills/game-release/SKILL.md) | Build size and asset checks, Vite staging, Cloudflare Wrangler deployment and recovery instructions. |

## Play or build on a starter

Run one command from this repository. Open the printed address and use Ctrl+C to stop the server. Only Node and npm are required for these previews.

| Command | Controls |
|---|---|
| `npm run play:2d` | ↑ / ↓ or W / S, or drag. P pauses. R retries. Sound is opt-in. |
| `npm run play:3d` | W pedals, S brakes, A / D steer. Hold Space and release near the lip. Escape pauses. On touch, pedaling is automatic. Requires WebGL 2. |

For a writable copy in a **new** folder use either command. Run `npm test` inside that copy. Serve the 2D folder itself or the 3D folder's `site/` directory over HTTP.

```sh
node scripts/setup.mjs create 2d ../my-airship
node scripts/setup.mjs create 3d ../my-ride
```

## Verify the toolkit

The root lockfile includes Playwright and Jolt. Install Chromium if neither Playwright Chromium nor Google Chrome is available. Run the following from this repository.

```sh
npm ci --ignore-scripts
npm test
npx playwright install chromium
npm run smoke
```

`npm test` checks the skill links, installer, starter copies, fixed-step replay, puzzle logic, physics, preview server, review viewer and release checker. `npm run smoke` drives the games in headless Chromium or Chrome. It exercises desktop and emulated touch input, manual and real-time playback, outcome and replay checks, and an offline audio render. Reports and screenshots go to `qa/`. These tests leave the mouse unlocked. Check pointer lock, actual speaker output and physical phones separately.

Try a level analysis, the collision demo, a static build check or an offline visual review.

```sh
node skills/game-design/assets/fragile-floor/check.mjs
node skills/game-physics/assets/jolt-drop/demo.mjs
node skills/game-release/scripts/weigh.mjs skills/browser-game/assets/starter/site --max-file-mib 25
node skills/game-art-direction/scripts/review.mjs qa/trail/menu.png qa/trail/jump.png --out qa/review.html
```

The examples and checks run locally. Deployment instructions are separate. The toolkit does not create a hosting account or publish a game.

## Credits and license

[MIT](LICENSE). The game briefs and engine exercises build on [nick-skills/game-making-skill](https://github.com/nickthelegend/nick-skills/tree/4a61c66daa6f5f968585c2cb60f7fb69a6ea412f/skills/game-making-skill). The browser-game workflow and Switchback adapt the supplied [MIT-licensed browser-game starter by anstap](skills/browser-game/assets/starter/site/LICENSE.txt). Its bundled [Three.js modules retain their own notice](skills/browser-game/assets/starter/site/vendor/three-LICENSE.txt). Preserve the notices in derived builds. Linked tools and services have separate terms.
