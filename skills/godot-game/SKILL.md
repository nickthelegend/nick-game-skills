---
name: godot-game
description: Build, debug and export 2D or 3D Godot games. Use for project.godot, GDScript, scene and resource architecture, input, character motion, lighting, headless gameplay tests or release presets. Includes a playable Godot 4 arcade starter.
---

# Godot games

Find `project.godot`, its main scene, renderer, enabled plugins, input map and supported platforms. Check the installed editor with `godot --version` and match the project's pinned version. Use the .NET editor for a C# project. Preserve the language and existing scene structure. Try the current game before touching the behavior being changed.

## Build a playable change

1. Define the input, the player's visible choice and its consequence. For a 3D game, establish unit scale and a camera view that exposes the next target. For 2D, verify world-to-screen scaling and touch mapping.
2. Use [scenes, input and motion](references/gameplay.md) to choose ownership for the rule, actor, HUD and persistence. Implement the rule and one bad input before adding effects.
3. Read [lighting, materials and frame cost](references/rendering.md) when choosing the renderer, importing assets, or polishing a realistic or stylized view. Compare the same moment on the intended target.
4. Exercise the actual scene from launch through a consequential action, failure or recovery, and retry. Use [testing and export](references/testing-export.md) to distinguish rule tests, interactive runs and final package checks. Report engine version, controls and outstanding device limits.

## Play and adapt Orbit Orchard

Copy [assets/starter](assets/starter/) to a new directory. This is a complete Godot 4.8 GDScript project with a 60 Hz simulation and vector art drawn in engine. Work in the copy. Substitute your editor executable for `godot` and run these from the copied project root.

```sh
godot --headless --path . --script res://tests/check.gd
godot --path .
```

Launch with Space or a tap. The ship orbits clockwise. Switch between two rings to catch gold fruit, survive 15 gates and avoid three impacts. Changing lanes takes 12 ticks. P or Escape pauses and R restarts. Buttons work with a pointer. Alternatively, import `project.godot` using the Project Manager and run the project with F5.

| Work on | Starting point |
|---|---|
| Difficulty and contact | [round.gd](assets/starter/round.gd) owns the clock, lane travel and gate checks. Keep `TIMES` increasing with one `FRUIT` entry per gate. |
| Input and scene lifecycle | [main.tscn](assets/starter/main.tscn) and [main.gd](assets/starter/main.gd) route keys, pointer input, pause and retry through a single controller. |
| Art direction | [sky.gd](assets/starter/sky.gd) draws both orientations from the same world model. Changing scale leaves contact timing alone. |
| Proof | [check.gd](assets/starter/tests/check.gd) drives the actual scene with key and pointer events, plus rule-level timing checks. |

For another genre, reuse only the relevant patterns. A native first-person game needs its own movement, geometry and camera. A card game needs a legal move model and undo or checkpoints. Keep [the starter license](assets/starter/LICENSE.txt) with derived work.
