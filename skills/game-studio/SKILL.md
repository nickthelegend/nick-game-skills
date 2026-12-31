---
name: game-studio
description: Turn an idea or prototype into a tested original game in Unreal Engine, Unity, Godot or the browser. Use for end-to-end production, engine choice, finding and combining reusable game libraries, porting mechanics, playtesting and delivery. For a focused engine task, use its specialist directly.
---

# Game studio

Open the existing project before choosing technology. Find its entry point, input map, build command, save format, target device and any working gameplay. Try the shortest path through the current game. Preserve intentional choices. When asked only for a design, critique or prompt, deliver that scope.

## Identify the target

Honor the requested engine and the project's pinned version. For an unfamiliar project, run `node scripts/inspect.mjs PATH_TO_PROJECT` from this skill directory with Node 22+. Add `--json` for a structured report. It reads a single root without running project code. Check the actual startup scene, renderer, input and target in the editor. If the user requests a port, keep the original playable while proving one encounter in the new project. See [engine handoff and acceptance checks](references/engines.md).

## From a one-line idea

Infer sensible defaults from the brief. Ask only when a missing choice materially changes the deliverable. For an open build, state the most important assumption and get to a playable loop.

1. **Write a playable promise.** “You pilot a paper boat through a storm. Open your sail for speed, close it to pass between bells. Reach the lighthouse with one fold intact.” Specify who acts, the competing incentives, the consequence, objective, recovery path and device. For a relaxing sandbox, define a satisfying transformation, persistence and undo.
2. **Choose a moment to prove.** Sketch the view one decision before it happens. Show the target, danger and route. State one visual rule and one control rule. Use [briefs and production prompts](references/prompts.md) for examples.
3. **Reuse working systems.** Check the engine, project and [tool guide](references/tools.md) before writing a new solver, generator, camera or effect. Use the [20-project integration guide](references/reuse.md) to compare candidates, check licenses and test the smallest useful combination. Keep one owner per system. Keep native projects in their own toolchains.
4. **Make the decision work first.** Separate input → rules → events → presentation. Keep one owner for world coordinates, thresholds and outcomes. Feed ordinary inputs through start, success, setback, pause and retry as appropriate. Preserve a failing case before fixing it. Test rules without a graphics device.
5. **Grow the slice.** Teach the verb safely, change one constraint, combine two familiar pressures, then provide relief. Spend art time where the camera lingers. Add an identifiable silhouette, depth, contact, motion with a cause and a sound paired with a visible change. Test a quiet view and the busiest frame.
6. **Play and revise.** Try a novice path, a skilled path and an unexpected input. Name the worst problem observed, fix it and replay the same moment. Recheck focus loss, a small display and a fresh run. Measure before reducing quality.
7. **Deliver the requested build.** Include a run command or verified link, controls, outcomes and untested targets. Keep it local unless publishing is authorized. For deployment, verify the target and the remote build after upload.

## Pick the relevant specialists

Open only the relevant sibling skills. If installed alone, use the loop above and the local references. All specialists can work independently.

| Need | Skill | First useful deliverable |
|---|---|---|
| Unreal Engine, Blueprints or C++ | [unreal-game](../unreal-game/SKILL.md) | A dedicated map, game mode and tested rule set |
| Unity, C# or prefabs | [unity-game](../unity-game/SKILL.md) | An editable scene with input and validation |
| Godot, GDScript or scene resources | [godot-game](../godot-game/SKILL.md) | A launchable project with a headless scene test |
| Pacing, difficulty, levels or progression | [game-design](../game-design/SKILL.md) | An encounter and a counterexample to test |
| Sprite games, puzzles, arcade or touch | [game-2d](../game-2d/SKILL.md) | Canvas starter or a scene in the existing engine |
| Browser 3D, traversal or exploration | [browser-game](../browser-game/SKILL.md) | Three.js route, lighting and replay |
| Models, UI or composition | [game-art-direction](../game-art-direction/SKILL.md) | A style brief and matched screenshots |
| Realistic effects in a playable 3D scene | [game-realism](../game-realism/SKILL.md) | A selection of 20 numbered prompts and matching in-game checks |
| Blender shot refinement or the frozen tower climb | [refine-better](../refine-better/SKILL.md) | A shot plan, test renders and a refined Blender scene |
| Feel, contacts, vehicles or rigid bodies | [game-physics](../game-physics/SKILL.md) | A fixed-step trace or Jolt drop test |
| Sound effects, ambience or mixing | [game-audio](../game-audio/SKILL.md) | An audible and visible interaction with mute |
| Automated play or frame pacing | [game-qa](../game-qa/SKILL.md) | Assertions, captures and timings |
| Web packaging or deployment | [game-release](../game-release/SKILL.md) | An inspected build directory and verified handoff |

For parallel work use the [shared contract](references/contract.md). For native projects, use the engine specialist's input, simulation, sound, packaging and testing paths. Playwright and the static server apply to web targets. Describe each proof separately, from portable rules through editor import to launching the packaged game.
