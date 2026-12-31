---
name: game-realism
description: Improve specific visual effects in a playable 3D game without changing gameplay. Use for wet roads, depth-based water, foliage, atmospheric light, worn materials, snow tracks, parallax windows and camera effects, or to list and combine the 20 numbered game realism prompts.
---

# Game realism

Choose effects by the problem visible from the player's camera. Preserve the current engine, controls, timing, collision, level layout and HUD.

## Choose a prompt

Use the [20 numbered effects](references/realism.md) in the order of the original images. A bare `/game-realism` lists them. Select by number or use the symptom table for a description. For example, a city drive might need wet roads (1), rooms behind the windows (18) and stronger speed cues (19).

From this skill folder, run the prompt tool with Node 22.13+ or read the same entries directly.

```sh
node scripts/prompt.mjs
node scripts/prompt.mjs 3
node scripts/prompt.mjs 1 18 19
```

For a prompt request, return the shared instructions once followed by the chosen effects in order. Stop before editing the game. For a tailored prompt, adapt the subject and checks to the actual camera and controls.

## Apply and check

1. For an implementation request, capture a baseline with the player's camera. Record the seed, viewport, quality level and point in the route. Identify the next action and which cues need to remain visible.
2. Apply the requested effects in the project's renderer. Follow the matching entries and their checks. For an open request, fix the most visible problem first and compare before adding another effect.
3. Replay the same approach at speed and compare the same shot. Check the smallest target display, the busiest moment and any reduced-motion mode. If an effect hides a hazard or exceeds the frame budget, reduce its cost or coverage and retest.
4. Show the comparison, frame times and remaining issues. Separate observed results from suggested checks when the game cannot run.
