---
name: unreal-game
description: Build, improve, debug and package Unreal Engine 5 games using C++, Blueprints or both. Use for UE projects, gameplay systems, Enhanced Input, animation, Chaos, world building, Lumen or Nanite performance, editor tests and cooked builds.
---

# Unreal Engine game development

Preserve the project's engine and build workflow. For a focused request, start with the broken interaction or the requested change. For a new game, choose a platform, input device, camera and one consequential playable decision. Establish a start, a consequence and a recovery path before extending the world.

## Find the actual project

For a fresh Windows setup or a missing editor, follow [install and verify on Windows](references/windows.md). It includes a read-only check of drive space, engine files, compiler and Windows SDK.

- Read the `.uproject` file, `Source/*.Target.cs`, module `.Build.cs` files, enabled plugins, `Config/DefaultEngine.ini` and project build scripts. Resolve `EngineAssociation` to the installed editor or source build, including a custom GUID. Match Epic's documentation version selector to that build. Do not migrate a project just to open it.
- Identify the launch map, map-specific GameMode override, possessed pawn, local controller and HUD. Capture the baseline in Play In Editor (PIE) or reproduce the current build failure. Preserve assets, plugin selections and unrelated settings.
- For a Blueprint-only project, follow its existing graphs. In the editor, inspect the parent class, inherited defaults, references and execution pins. Compile and save only changed assets. Without editor access, provide exact node wiring and distinguish it from saved changes. Binary `.uasset` and `.umap` files need the editor or a supported asset pipeline.
- For a new C++ project, use the intended editor version's matching project template and platform tools. A Blank Games project works for the starter. Prefer a character or vehicle template for locomotion-heavy work.

## Build the right slice

| Need | Open | First proof |
|---|---|---|
| A playable example without downloaded content | [Beacon Drift](references/starter.md) | Collect beacons, dodge mines, pause and retry on one isolated map. |
| C++, Blueprints, input, camera, animation, physics or multiplayer | [Gameplay implementation](references/gameplay.md) | One action works through possession, failure and respawn. |
| Realistic or stylized 3D, imports, world building or slow frames | [Art and performance](references/world.md) | Compare the same shot and approach on the intended hardware. |
| Build errors, Unreal Automation, packaging or delivery | [Build, test and ship](references/build.md) | Build the pinned target and play the packaged map on the requested platform. |

For a third-person game, start with a visible goal, a walkable ramp and a tight corner. Prove camera clearance, braking distance, landing and recovery there. For a vehicle, settle the chassis, speed and surface change before dressing the route. For a tactical or puzzle game, test legal moves, unreachable states and undo from the rule layer. Preserve the requested game and style when adapting examples.

## Verify what was actually played

Repeat a successful run, a deliberate mistake, a restart and a map reload. Check the real game camera at the smallest supported viewport. Reproduce the toughest encounter in a cooked build before making shipping claims. Report the engine build, map, target, launch method, controls, evidence and remaining gaps. Keep portable C++ results, Unreal compilation, editor play and packaged play distinct. If the editor is absent, continue with source changes and runnable checks, then identify the exact engine validation still needed.
