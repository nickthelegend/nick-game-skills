---
name: game-art-direction
description: Choose or refine a game’s visual style, camera framing, lighting, characters, scenery, HUD, and effects. Use for realistic or stylized 3D, pixel art, painted or vector 2D, asset briefs, and visual reviews of gameplay captures.
---

# Game art direction

Design the shot the player must read while making a decision. For an existing game, capture that moment first and preserve the controls, hitboxes and timing while changing the picture. If the request is a critique or an art brief, deliver that directly.

## Establish the look

- Turn mood words into a rule a second artist could follow. “Lonely” might mean a single warm window breaking an uninterrupted cold skyline. Identify which cue serves play and which detail gives the place its identity.
- State the player’s next decision, what must be visible before it, and what can disappear on a small screen. Place the actor, threat and destination in a flat value sketch. Check it from the actual camera.
- Choose a [style recipe and asset prompt](references/styles.md). Use the user's chosen style. When open, match detail to apparent size and camera distance, then commit to a silhouette language, a light source, and a motion rule. Carry those decisions through menus, icons and effects.
- For imported models, plants, lighting or an expensive render pass, follow the [3D production checks](references/production.md). Keep source art editable and verify the game loads the final exported files.
- If installed, use [game-realism](../game-realism/SKILL.md) for specific 3D effects and [refine-better](../refine-better/SKILL.md) for an offline Blender cinematic.

## Stage the critical moment

| Situation | Try | Check in play |
|---|---|---|
| High-speed turn or jump | Lead the view toward the exit, cap lead at reversals, keep the horizon stable. | Measure from first readable cue to last useful input. At 18 m/s a 0.8 s warning needs 14.4 m **before** that input point. Add a marker if a crest hides the exit. |
| Tight room or platform edge | Give landings a clear lip and a contact shadow. Make foreground occluders recede while they cross the actor. | Trace the actor’s feet through a landing, then reverse direction near a wall. Camera correction should preserve the next target. |
| Dense tactical board | Reserve the highest local contrast for the current selection and actionable tiles. Differentiate blocked, threatened and available cells by outline or pattern. | Cover the legend. Can a player identify the selected unit and a valid move with color removed? |
| Rewards, damage or a crowded HUD | Animate from the event toward its counter. Anchor persistent UI outside the aim, horizon or landing area. Pair colors with icons or shape changes. | Trigger overlapping events, the widest score and touch controls. Keep the next cue visible with effects enabled and with shake, flashes and trails reduced. |

For implementation requests, finish one playable segment before expanding the asset set. Compare with effects off to identify what actually improves the read.

## Inspect the result

Capture the same seed, camera, viewport and playhead before and after. Include the busiest moment and the smallest supported display. Use consecutive frames for shimmer, foot sliding and camera jumps. For an offline review board, run this from the skill folder with Node, supplying one or more PNG, JPEG or WebP captures.

```sh
node scripts/review.mjs before.png after.png --out review.html
```

Open the new HTML locally. It embeds the captures and refuses to replace an existing file. Check thumbnails for the first thing the eye finds, grayscale for value separation, blur for competing detail, and 1:1 for seams. Wipe between the first two images when their dimensions match. Check color vision accessibility separately.

Report a specific observation, its effect on a decision, the change and the evidence. For instance, “At the bridge the gate merged with the sun. A dark crossbar now outlines the opening from the first bend on mobile.” Only claim checks actually performed.
