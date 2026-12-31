---
name: refine-better
description: Refine a Blender scene or cinematic through Blender MCP, test renders and targeted corrections to models, PBR materials, lighting, rig contacts, physics and camera motion. Use for /refine-better, a first-person frozen radio tower climb, or a request to make a Blender shot look more realistic. Can also return the saved tower prompt on its own.
---

# /refine-better

Use the camera view to decide what needs work. Keep a before frame and compare each change against it.

## Choose the shot

- **`/refine-better` or `/refine-better tower`** uses the [frozen tower brief](references/frozen-tower.md), including the original prompt, the slip and recovery, and suggested test frames. Read it before working.
- **`/refine-better prompt`** returns only the original prompt in that file.
- **Text-only requests** such as editing a prompt or planning a shot end with the requested text. Leave Blender untouched.
- **A different subject or an existing shot the user wants to keep** takes precedence. Use the refinement process below with their camera, duration, art direction and delivery settings. Leave the tower, storm and preset out of other shots unless requested.

## Start from the actual scene

1. Discover the available Blender MCP tools and connect. Read back the active file, scene, camera, units, frame range, render settings, rigs, linked assets and existing caches. Confirm which scene the user means before changing anything if there are multiple plausible targets.
2. Work on a versioned copy, keep the source intact and give new caches and renders their own paths. Save a camera-view baseline at the important beats. Preserve useful models, animation, constraints and composition.
3. If MCP is unavailable, use local Blender on a supplied file copy when that fits the request. State which path was used. If the shot only exists in an inaccessible live session, identify the missing connection or file. Never substitute an unrelated open project.

## Refine what the camera sees

1. **Block the motion first.** Play a low-cost preview at delivery speed. Lock planted hands and feet to targets in the contacted object's space. Blend IK influence on release and match transforms before switching parents. Check reach, balance and where weight transfers before simulating cloth, rope or debris.
2. **Spend detail at camera distance.** Replace visible primitives with constructed profiles, joints, fasteners and small bevels. Allow wear at edges, deposits in recesses and clean streaks where hands rub. Check scale against a familiar part in frame.
3. **Build materials under moving light.** For the tower, use the requested 4K–8K Poly Haven scans. Record sources and local paths. Use colour management appropriate to the base colour, read roughness, normal and height maps as data, and match texture scale to the geometry. Use micro-displacement where relief changes a silhouette or contact. Check for obvious tiles and floating layers at a grazing angle. Identify any stand-ins if a scan is unavailable.
4. **Give every light a source.** Balance direct light, indirect bounce, reflections and contact shadows before grading. Use ambient occlusion sparingly where bounce already darkens creases. Verify that fog preserves depth, highlights hold detail and moving light reveals differences between materials.
5. **Settle the camera and simulations.** Separate deliberate gaze from body inertia and vibration. Apply shared movement once so the camera and subject agree. Simulate and cache secondary motion against the final contact animation with enough pre-roll to settle. Rebuild affected caches after timing changes.

## Render, inspect and repeat

For the tower, run [tower_settings.py](scripts/tower_settings.py) in the active Blender working copy through MCP.
It sets frames 1–840 at 60 fps, 2560×1440, Cycles with up to 256 adaptive samples, OpenImageDenoise, AgX and
a quarter-frame shutter. It changes settings in memory only. Set the grade, lighting and output paths for the shot.

- Use quick previews for timing. Render representative frames through the final camera and inspect full-size crops of contact points, material transitions and silhouettes. Watch short sequences around fast events for jitter, sliding, clipping and denoiser flicker.
- For each visible problem, record the frame, defect, likely cause and change. Fix the largest distraction first, render the same frames again and compare. Repeat until the shot holds up in motion or report what limits the next pass. Restore final settings after previews.
- Save the refined scene and test frames. For a requested final animation, render a resumable image sequence, verify frame continuity and duration, encode at the chosen frame rate and watch the result. For a scene or test-frame request, deliver those assets.
- Return paths to the working file, comparison frames and any finished animation. Distinguish rendered output from previews, list remaining defects and call out missing assets or unverified details.
