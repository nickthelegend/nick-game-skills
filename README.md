# nick-game-skills

Fourteen game-making skills for **Claude Code and Codex**. Build an original game in **Unreal Engine 5, Unity 6, Godot 4 or the browser**. Start with a one-line idea or bring a specific mechanic, scene or performance problem to an existing project.

| Switchback · Three.js | Skylark · Canvas 2D |
| --- | --- |
| [![A rider jumps above a sunlit pine forest](docs/switchback.png)](skills/browser-game/assets/starter/) | [![An airship weaves through stars and mines over mountains at sunset](docs/skylark.png)](skills/game-2d/assets/starter/) |
| Steer through two jumps on a downhill time trial. | Collect eight stars and survive twelve gates. |

Both pictures come from the playable starters. Both games run locally without external art, sound files or a build step.

**[Engine setup](#native-starters)** · **[Prompt library](skills/game-studio/references/prompts.md)** · **[Tool guide](skills/game-studio/references/tools.md)** · **[Art styles](skills/game-art-direction/references/styles.md)** · **[Playtest recipes](skills/game-qa/references/scenarios.md)**

**[Reuse 20 GitHub projects](skills/game-studio/references/reuse.md)** · Choose a library, generator or source example by task. Try the [jet-ski race prompt](skills/game-studio/references/prompts.md#jet-ski-race) for Three.js, Rapier, postprocessing and ZzFX. The guide covers licensing, collision tests, frame pacing and offline delivery.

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
| Only the realism and Blender skills | `node scripts/setup.mjs install codex game-realism refine-better` or `node scripts/setup.mjs install claude game-realism refine-better` |
| Add only the three native engine skills to Codex | `node scripts/setup.mjs install codex unreal-game unity-game godot-game` |
| Selected skills in a project | `node scripts/setup.mjs install ../my-game/.claude/skills game-design game-qa` |

The installer copies the selected folders and license, skips dependencies and stops if a requested skill already exists. Review local changes before replacing an older copy. Open a new agent session in the game project. Install editors and platform toolchains separately.

## Start with a prompt

Use `/game-studio` in Claude Code or `$game-studio` in Codex. Tell the agent what a player should feel and name the target device. Add an engine or a reference if you have one.

> $unreal-game Build a realistic mountain rescue at blue hour in my UE5 project. Give me one climbable ridge, a sheltered route and a wind-exposed shortcut. Test a failed climb and a checkpoint reload. Show me the most expensive frame on the ridge and the same view after tuning.

> /unity-game Make a hand-painted harbor puzzle in Unity 6. Each bell changes the water level. Put the tide rules in C#, give me an editable demo scene and prove a win, a flood and an undo.

> /game-studio Build a realistic coastal bike run in the browser. Race the last ferry at dusk. Give me a fast risky boardwalk and a slower paved road. Let me hear tires change on the planks. Test one clean run and one missed ferry, then show the fork at phone width.

> $game-studio Make a cozy pixel puzzle about a lighthouse keeper. Every step cracks the ice. Let me undo, check that every level has a solution and show me a screenshot of the hardest decision.

> $game-art-direction Keep my rules and hitboxes. Make the flooded cave feel hand-painted, with pale reflections under the boat. Compare the same bend before and after in color and grayscale.

The [prompt library](skills/game-studio/references/prompts.md) includes native engine briefs, ten engine exercises and focused prompts for tuning, art, audio, speed, porting and release. The [tool guide](skills/game-studio/references/tools.md) covers the 24 tools in the Down the Wall list plus five from [nick-skills](https://github.com/nickthelegend/nick-skills). The [20-project guide](skills/game-studio/references/reuse.md) adds 13 more and revisits seven in context. These are optional references. Installing the skills adds no game dependencies.

### 3D realism and Blender shots

Use `/game-realism` to list the [20 effects](skills/game-realism/references/realism.md) adapted from [@cryptowluha’s examples](https://x.com/cryptowluha/status/2138267182588911958). The numbers match the images. Try `/game-realism 1 18 19` for wet roads, window interiors and motion blur at speed. To print a combined prompt from the repository, run `node skills/game-realism/scripts/prompt.mjs 1 18 19`.

Use `/refine-better` for the [frozen radio tower climb](skills/refine-better/references/frozen-tower.md) in Blender through MCP. Use `/refine-better prompt` to get the original text, or describe another shot to keep its subject and timing. In Codex, use `$game-realism` and `$refine-better`.

## The skills

| Skill | What it gives you |
|---|---|
| [game-studio](skills/game-studio/SKILL.md) | The end-to-end workflow, engine choices, briefs and a shared contract for parallel work. |
| [unreal-game](skills/unreal-game/SKILL.md) | Beacon Drift, a UE5 source plugin with Blueprint events, plus world building, profiling, automation and packaging. |
| [unity-game](skills/unity-game/SKILL.md) | Tideglass, a Unity 6 puzzle with a scene generator, C# rules, validation tools and player build instructions. |
| [godot-game](skills/godot-game/SKILL.md) | Orbit Orchard, a complete Godot 4.8 arcade project, plus GDScript architecture, lighting, scene tests and exports. |
| [game-design](skills/game-design/SKILL.md) | Level pacing, progression, playtest questions and a puzzle solver that finds trapped states. |
| [game-2d](skills/game-2d/SKILL.md) | Skylark, a complete Canvas game with keyboard and touch controls, plus PixiJS and Phaser recipes. |
| [browser-game](skills/browser-game/SKILL.md) | Switchback, a 3D course, rider, chase camera, forest, speed-based sound, quality scaling and automated pilot. |
| [game-art-direction](skills/game-art-direction/SKILL.md) | Realistic, stylized, painterly, vector and pixel art workflows, model preparation and an offline screenshot viewer. |
| [game-realism](skills/game-realism/SKILL.md) | Twenty prompts for materials, light, weather, scale and camera effects with checks during play. |
| [refine-better](skills/refine-better/SKILL.md) | Refine a Blender shot through test renders. Includes a 14-second first-person tower climb and a Cycles preset. |
| [game-physics](skills/game-physics/SKILL.md) | Movement tuning, contact and recovery, a runnable Jolt example and guidance for Rapier and mesh queries. |
| [game-audio](skills/game-audio/SKILL.md) | Sound cue design, a Web Audio impact module, mute and resume checks, howler.js, Tone.js and ZzFX. |
| [game-qa](skills/game-qa/SKILL.md) | Local server, Playwright runner, real input scenarios, screenshots and frame interval reports. |
| [game-release](skills/game-release/SKILL.md) | Build size and asset checks, Vite staging, Cloudflare Wrangler deployment and recovery instructions. |

## Native starters

Already have a game? Run `npm run inspect -- "../my game"` from this repository. Add `--json` for structured output. The [project survey](skills/game-studio/references/engines.md) reads common project files without running game code. Match the editor version and verify the startup map or scene.

Setting up Unreal on Windows? Use the [installation guide and local toolchain report](skills/unreal-game/references/windows.md) to check free space, editor files, cache location and C++ prerequisites before building.

| Example | From the repository root | Then |
|---|---|---|
| [Beacon Drift](skills/unreal-game/references/starter.md) | `node scripts/setup.mjs add unreal ../MyCppGame` | Use a UE5 **C++** project. Enable the plugin, build the Editor target and select its GameMode on an empty test map. Collect nine diamonds and survive the course. |
| [Tideglass](skills/unity-game/SKILL.md) | `node scripts/setup.mjs add unity ../MyUnityGame` | Use a clean Unity 6 Universal 3D or Built-in 3D project. Choose **Tools → Tideglass → Create demo scene**, validate and press Play. Reach both lights and sail home in 28 turns. |
| [Orbit Orchard](skills/godot-game/SKILL.md) | `node scripts/setup.mjs create godot ../MyOrchard` | Open the new project in Godot 4.8 and press F5. Use Space or tap to change orbit, collect fruit and evade mines. |

Close the editor before using `add`. It copies only `Plugins/BeaconDrift` or `Assets/Tideglass`, refuses existing destinations and leaves project settings unchanged. For a separate source copy use `node scripts/setup.mjs create unreal ../BeaconSource` or `node scripts/setup.mjs create unity ../TideglassSource`. Both need a host project. A Blueprint-only game can use the [UE gameplay guide](skills/unreal-game/references/gameplay.md) directly.

[![Orbit Orchard running in Godot, with a ship approaching two rings of fruit and mines](docs/orbit-orchard.png)](skills/godot-game/assets/starter/)

## Browser starters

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

Choose the checks for the engine you use. They run in temporary directories. Keep editor imports, rendered playthroughs and launches of packaged builds as separate checks.

| Command | Prerequisites and coverage |
|---|---|
| `npm run check:unreal` | CMake, CTest and a C++17 compiler. Tests scoring, loss, pause and replay at five frame rates. Set `GAME_CXX` to a GCC or Clang executable, or `GAME_EMXX` to a configured Emscripten C++ executable, to bypass CMake. Build the plugin and run [Unreal Automation](skills/unreal-game/references/starter.md#test-in-unreal) separately. |
| `npm run check:unity` | .NET SDK 9 or later. Runs the bundled C# puzzle checks and parses both input configurations. Add `-- ../MyUnityGame` to check a trusted project's Tideglass sources. Follow the [Editor checks](skills/unity-game/references/delivery.md) to test Unity bindings, serialization and the player. |
| `npm run check:godot` | Godot 4.8 on PATH or set `GODOT_BIN` to its executable. Runs the main scene and input tests headlessly. Verify rendering and touch on the target device. |

The root lockfile includes Playwright and Jolt. Install Chromium if neither Playwright Chromium nor Google Chrome is available. Run the following from this repository.

```sh
npm ci --ignore-scripts
npm test
npx playwright install chromium
npm run smoke
```

`npm test` checks the skill links, project survey, installer, starter copies, fixed-step replay, puzzle logic, physics, preview server, review viewer and release checker. `npm run smoke` drives the two browser games in headless Chromium or Chrome. It exercises desktop and emulated touch input, manual and real-time playback, outcome and replay checks, and an offline audio render. Reports and screenshots go to `qa/`. These tests leave the mouse unlocked. Check pointer lock, actual speaker output and physical phones separately.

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
