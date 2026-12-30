---
name: unity-game
description: Build, debug, playtest, profile or package Unity 2D and 3D games. Use for Unity scenes, prefabs, C# MonoBehaviours, input, animation, physics, URP or HDRP, Editor automation, Build Profiles and target-device performance. Includes a Unity 6 lighthouse puzzle starter.
---

# Unity game development

Start at the root containing `Assets/`, `Packages/` and `ProjectSettings/`. Read `ProjectSettings/ProjectVersion.txt`, `Packages/manifest.json` and `packages-lock.json` under Packages. Inspect the current boot scene, active renderer for the target quality level, input backend, assembly definitions, build target and test entry points. Open the pinned Editor. Keep existing versions and project settings unless changing them is part of the job. For a fresh project choose a supported [Unity 6 LTS](https://unity.com/releases/unity-6) and an appropriate template.

## Choose the task

- **Existing game.** Reproduce the requested change from the real entry scene, including the path a player takes to reach it. Keep any save data, prefab ownership and serialized references intact. Follow [project and asset integration](references/project.md).
- **New game.** Make one playable scene with input, a legible choice, consequences and a way to try again. Use the starter below when a grid or turn mechanic fits. For a platformer, driving game or first-person world, build the actual controller and camera before expanding the environment. See [input, physics and presentation](references/gameplay.md).
- **Performance, tests and export.** Use [Editor validation and player builds](references/delivery.md). Separate code checks, Editor import, Play Mode, player startup and device results in the handoff. Identify the first failing layer when blocked.

## Play Tideglass

A small original 3D turn-based puzzle for a clean **Universal 3D** or **Built-in 3D** Unity 6 project. The [starter](assets/starter/) is a folder to merge into an existing project. It expects the default assembly layout and either the Input System package with its backend enabled or the legacy Input Manager. Use a separate example project when the production game has a different setup.

1. Copy [Assets/Tideglass](assets/starter/Assets/Tideglass/) into the project's `Assets/` with the same name. Keep the license. Wait for import and resolve the first compiler error if any. Unity generates the initial asset metadata.
2. Save your work. Choose **Tools > Tideglass > Create demo scene**. The [builder](assets/starter/Assets/Tideglass/Editor/DemoTools.cs) creates a new scene and materials in `Assets/Tideglass/Generated/`. It refuses to replace that folder and leaves build settings untouched. To revisit, open `Generated/Tideglass.unity`.
3. Choose **Tools > Tideglass > Validate demo scene**. This reopens the saved scene, checks links and materials and runs the [rule checks](assets/starter/Assets/Tideglass/Editor/CrossingChecks.cs). Press Play with the Game view focused.
4. Sail to both gold lights and return to the striped lighthouse within 28 moves. Avoid ending a turn on a red X, including when waiting. The numbers show threatened columns from left to right, current then next. Use arrows or WASD, Space to wait, Z to undo and R to retry. The on-screen controls accept clicks and taps.
5. Try Right twice to flood, undo and wait to change the tide. Verify the complete route in [delivery](references/delivery.md). Inspect the board and control bar in landscape and portrait. Add the scene to a dedicated Build Profile for a standalone test.

For an Editor-independent check run `node scripts/check.mjs` from this skill folder with Node 22+ and .NET SDK 9+. The [checker](scripts/check.mjs) builds [Crossing.cs](assets/starter/Assets/Tideglass/Crossing.cs) with its actual tests in a temporary project and parses the Editor and [presentation](assets/starter/Assets/Tideglass/TideglassBoard.cs) sources under both input defines. Unity API binding, serialization, rendering and device input still require Unity.

To adapt it, change the model and expected traces first. The sample assumes a 5 × 5 board, a start at bottom left, one light on each shore and a three-column tide. Update the marker placement, masks and framing together if these invariants change. Rebuild generated content in a separate fresh demo project to preserve hand edits.
