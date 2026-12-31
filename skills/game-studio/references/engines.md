# Start in the right project

For an existing game, inspect the repository, build instructions, scene or map and any local edits. Run the [project survey](../scripts/inspect.mjs) from the skill folder with Node 22+. Point it at an individual project rather than a parent containing multiple games.

```sh
node scripts/inspect.mjs "/path/to/game"
node scripts/inspect.mjs "/path/to/game" --json
```

It reads conventional manifests and selected simple settings from one directory. No engine process runs. It cannot resolve editor state, inherited defaults, asset GUIDs, platform overrides or conditional build code. Check the actual target in the editor or the build configuration. A staged set of plugin files alone has no project version.

For web projects, `declaredLibraries` reports recognized names in `dependencies` and `devDependencies`. Check [integration tests and license cautions](reuse.md) for tools you find. The survey does not resolve aliases, lockfiles, vendored scripts or offline generators. A helper such as Anime.js alone does not establish a game engine. LittleJS can support either 2D or 3D.

| Root marker | What to establish first | What can mislead |
|---|---|---|
| Unity `ProjectSettings/ProjectVersion.txt` | Editor revision, [package manifest](https://docs.unity3d.com/6000.0/Documentation/Manual/upm-manifestPrj.html), active input backend, startup scene and Build Profile | A [quality-level pipeline override](https://docs.unity3d.com/6000.0/Documentation/Manual/srp-setting-render-pipeline-asset.html) can change the renderer. The global scene list can differ from a profile. |
| Unreal `*.uproject` | Association, modules, targets, [plugins](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine), default game map and GameMode | Custom engine associations can be local IDs. [Configuration layers](https://dev.epicgames.com/documentation/en-us/unreal-engine/configuration-files-in-unreal-engine) and [map overrides](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-mode-and-game-state-in-unreal-engine) affect packaged play. |
| Godot `project.godot` | Engine version, language, [run/main_scene](https://docs.godotengine.org/en/stable/classes/class_projectsettings.html), renderer, autoloads and [export presets](https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html) | A UID may resolve to a path only after import. Running a single scene can bypass startup. |
| Web `package.json` or `index.html` | Resolve the actual app root, package manager, import map, asset base and renderer | A canvas or installed package alone cannot distinguish an overlay from the main game. |

## Choose the first deliverable

- **New Unity project.** Use a matching template in the Editor or Hub. Add sources to a fresh namespace, let the editor generate stable asset metadata, create an editable scene, save, close and reopen it. Verify the intended scene is in the build.
- **New Unreal project.** Decide whether the team wants a Blueprint-only or C++ project. Use the target version's project wizard. For Blueprint-only work leave the language and build toolchain intact. For native code first compile an unchanged Editor target, then add one module or plugin and test it on a dedicated map.
- **New Godot project.** An ordinary text project and scene can launch with the matching editor. Keep imported resource paths portable across case-sensitive file systems.
- **No editor on this host.** Deliver portable rules, native adapter code, a repeatable editor setup and a verification command. Test the portable portion if possible. Identify exactly what still needs the editor. Preserve the requested engine.

## Port a single encounter

Take one short route in the source game and record what goes in and what the player sees. For example, stand 2 m from a 1 m obstacle, start moving, jump at a visible seam and land on a platform. Record the apex time, whether the feet clear, where the camera lands, and when a landing event fires.

1. **Capture intent.** Store movement in actor-local forward and right components, jump press and release as edges, elapsed time in seconds, and a stable start state. Record the camera, FOV convention and collider dimensions separately.
2. **Calibrate scale and axes.** Place a known-size box and an asymmetric arrow model. Walk forward, turn right and jump. Confirm orientation, one-way surfaces, gravity, collider origin and root motion after import. Apply unit conversion in one place. Never copy raw Euler angles across coordinate systems.
3. **Rebuild in the target loop.** Express movement with native controllers. Keep one owner for physics, animation displacement, input and UI focus. Match traversal time and jump range before spending time on shaders.
4. **Replay the same intent.** Compare apex, clearance, event counts, recovery position and final outcome within tolerances chosen from the obstacle. Check pause midair, restart during a transition and an invalid input. Render the cue before and after the last viable input.
5. **Check a packaged build.** Start outside the editor from a new save and a supported older save. Verify the default scene, asset loading, player settings, controller reconnect and suspend/resume. Test at the target resolution and frame budget.

## Record what passed

Use only the rows relevant to the task. Preserve a useful reproduction command and a failing input trace when blocked.

| Layer | Acceptable evidence |
|---|---|
| Rules | Tested code, seed or input trace, expected and observed outcome |
| Engine integration | Real editor or engine import, compilation, binding checks, clean startup log |
| Play | An input performed through the game and its visible result, including retry |
| Presentation | Actual gameplay frames at action distance, readable warnings and measured frame times |
| Distribution | A packaged build launched on the target or a tested published URL |

A C# syntax check cannot validate Unity serialization. A portable C++ test cannot prove an Unreal module loads. A headless engine test cannot establish shader correctness. State these gaps explicitly.
