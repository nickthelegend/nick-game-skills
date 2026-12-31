# 20 ways to improve a 3D game

Adapted from [@cryptowluha’s 20 illustrated examples](https://x.com/cryptowluha/status/2138267182588911958).
The numbers match the images. Each prompt adds a test you can run in your own scene.

From the skill folder, list the effects, print one, or combine several into a single prompt.

```bash
node scripts/prompt.mjs
node scripts/prompt.mjs 3
node scripts/prompt.mjs 1 18 19
```

## Pick by what looks wrong

| What you see | Where to start |
|---|---|
| Bare or tiled ground | [2 Ground cover](#2-ground-cover-in-clusters), [17 Paving](#17-paving-without-visible-repeats) |
| A dry street, painted sea or untouched snow | [1 Wet roads](#1-wet-roads-and-puddles), [3 Water depth](#3-shallow-and-deep-water), [16 Tracks](#16-footprints-and-wheel-tracks) |
| A blank stare or opaque wings | [4 Eyes](#4-eye-reflections), [7 Backlighting](#7-light-through-thin-materials) |
| A small-looking world or a weightless giant | [5 Haze](#5-distance-and-valley-fog), [11 Scale](#11-scale-and-weight) |
| Plastic props, grey armour or sharp boxes | [8 Wear](#8-wear-and-dirt), [9 Metal](#9-metal-reflections), [20 Bevels](#20-bevels-and-chipped-edges) |
| Flat daylight or a forest with no visible shafts of light | [6 Low sun](#6-low-side-light), [13 Sunbeams](#13-sunbeams-and-dust) |
| Cold fire or lifeless night scenes | [10 Bloom](#10-bloom-and-light-spill), [12 Light colour](#12-warm-and-cool-light) |
| Floating furniture or windows that look painted on | [14 Contact shade](#14-ambient-occlusion), [18 Interiors](#18-window-interiors) |
| A distracting background or a slow-looking chase | [15 Focus](#15-close-up-depth-of-field), [19 Speed](#19-motion-blur-at-speed) |

Choose the smallest set that fits the shot. A lantern beside a snowy path calls for **12** if the light is flat,
**10** if the flame looks painted on, and **16** if the player walks away without leaving a trace. A request for a
specific effect takes priority. Keep the game's art direction, including deliberate flat shading or a fixed camera.

## Shared instructions

The [prompt tool](../scripts/prompt.mjs) puts this block first when you supply one or more effect numbers.
For a browser game, use the project's replay or the optional `game-qa` skill to compare frames at the same point in the run.

<!-- rules -->
```
Work in my game's current engine and style. Change only the requested visuals. Preserve the controls, collision,
timing, level layout and HUD. Take a baseline shot, then repeat it with the same camera, game state and resolution.
Check the result in motion as well. Compare frame times on the same route and stay within the game's performance
budget. Show me the matching shots, what changed and anything you couldn't verify.
```

## Effects

### 1. Wet roads and puddles
```
Make the street look freshly rained on. Use the road's height or a drainage mask to pool water in hollows.
Darken the damp asphalt. Keep its grain visible so signs and lamps stretch into soft streaks towards the viewer.
Reserve sharp, level reflections for still puddles.
Drive past a bright sign. Its reflection should move with the view and break up as it crosses rough ground.
```

### 2. Ground cover in clusters
```
Fill the bare field with thousands of instanced blades. Vary height, bend and colour within each patch.
Let clusters of flowers, fallen leaves, twigs and pebbles thin out along paths. Send a gust across the field
so the stems bend in sequence while stones stay still.
Walk from the path into the grass. Check for visible rows, floating roots and patches popping in at a distance.
```

### 3. Shallow and deep water
```
Use the gap between the water surface and the bed to control colour and clarity. Show sand in the shallows,
pass through turquoise and lose sight of the bottom in deep blue water. Break up the waterline with foam around
rocks, hulls and beaches. Reflect more sky at grazing angles.
Orbit a shallow rock. The depth bands should stay anchored to the bed while the sky reflection changes.
```

### 4. Eye reflections
```
Give each iris fine radial fibres beneath a glossy, transparent cornea. Tint the whites slightly grey, let the
upper lid shade the eye and position a small catchlight near the top using the scene's key light.
Turn the head and blink. The glint should slide across the curved eye, disappear under the lid and return
without looking like a white dot painted on the pupil.
```

### 5. Distance and valley fog
```
Separate foreground, middle ridges and far peaks with atmospheric haze. Keep nearby edges crisp. Fade distant
contrast into the local horizon colour, cooler away from the sun and warmer towards it. Pool denser mist in
valleys and let the peaks emerge above it.
Pan from the sun to the opposite horizon. Check for a grey seam against the sky and keep the next hazard legible.
```

### 6. Low side light
```
For a golden-hour scene, put the sun 10–15° above the horizon and off to one side of the opening view.
Give the lit faces an amber cast and let blue skylight fill the shade. Keep shadows tight at the object's feet,
then soften their edges as they stretch across the ground.
Turn the camera. The sun should stay fixed in the world and the long shadows should still meet their casters.
```

### 7. Light through thin materials
```
When a leaf, ear, cloth panel or wing is backlit, transmit a warmer version of its colour through the thin areas.
Use a thickness mask to keep veins, seams, bones and the solid body dark. Tie the response to the incident light.
Walk around the subject. The glow should recede on the front-lit side and disappear when the sun is blocked.
```

### 8. Wear and dirt
```
Give this object a history of use. Put mud near ground level and behind wheels, dust on upward-facing ledges,
and scratches where hands, tools or impacts wear the paint away. Reveal the underlying material at chipped edges.
Use the same wear masks to vary roughness so dust dulls the finish and clean paint catches light.
Rotate the object under a lamp. Check that wear follows contact points and the same stain never repeats across panels.
```

### 9. Metal reflections
```
Give the metal a world to reflect. Build an environment map with bright clouds, a distinct horizon and darker
terrain below. Use the scene's light direction and vary the sharpness of reflections with fine scratches and
roughness. Keep painted areas distinct from exposed metal.
Orbit the object. A band of sky should travel across curved metal while the scratches stay attached to the surface.
```

### 10. Bloom and light spill
```
Make the hottest parts of a lamp, fire or lava stream glow. Isolate bright emitters before adding a narrow halo
that falls off quickly. Light nearby surfaces separately with the source colour and let the spill weaken with distance.
Switch the source off and on. The nearest rock should change colour, distant shadows should stay dark and the HUD
should stay crisp. Check that bright ordinary surfaces don't glow.
```

### 11. Scale and weight
```
Make the giant feel enormous. Put a familiar scale cue near its feet, such as a person or parked car, and birds
near its shoulders. If the camera allows it, frame the reveal from near ground level looking up. Let the head
fade into haze. Give secondary movements a slow, heavy follow-through while preserving attack and hit timing.
Check that you can judge its height in a still and read its attack warning during play.
```

### 12. Warm and cool light
```
Give the night sky a broad, cool blue fill. Use one local source, such as a fire, lamp or window, to throw
amber light from the other side of the character. Let the warm pool fall away into the cold surroundings.
Walk away from the light. The warm side of the character should fade into blue shade, with detail still visible
in the face and clothing.
```

### 13. Sunbeams and dust
```
Let shafts of sunlight enter through a few real gaps in the canopy or a window. Align them with the sun,
catch the light in thin mist, and drift sparse dust motes through it. Make each beam strongest at the opening
and let it dissolve before it reaches the ground.
Move sideways past a trunk. Check that solid objects block the rays and no bright stripe follows the camera.
```

### 14. Ambient occlusion
```
Ground the scene with soft ambient occlusion. Darken indirect light locally under chair legs, along wall joints,
inside shelf corners and in cloth folds. Scale the radius to each contact and let the shade fade quickly.
Check a chair at floor level. Its feet should meet the floor convincingly, without black outlines, a dirty halo
or a dark rim against the sky.
```

### 15. Close-up depth of field
```
In a close shot, focus on the face, weapon or item being presented. Track its distance from the lens.
Gradually soften the background behind it and let far lamps form round discs of light. Ease back to a clear
view before running, aiming or fighting resumes.
Move the subject and exit the shot early. The subject should stay sharp, with no blur left on hazards or text.
```

### 16. Footprints and wheel tracks
```
Let snow deform at actual foot and tyre contacts. Stamp a depression with a small raised lip into a local
height field, update the shading from that shape and let snowfall gradually fill old tracks. Alternate footfalls
and join wheel paths continuously. Keep the collision surface unchanged.
Turn back and look along the snow at a low angle. Check for real relief, no marks during jumps and older tracks
softening before new ones.
```

### 17. Paving without visible repeats
```
Break up the repeating cobbles. Use a stable tile seed to rotate and flip compatible variations, keeping seams
and normals aligned. Give the stones slight height differences. Carry broad changes in tone across many tiles
and interrupt obvious repeats with moss in joints, a crack or a puddle in a hollow.
Look down from above and then walk across it. Check for repeated stains, split seams or detail that swims.
```

### 18. Window interiors
```
Put apparent depth behind flat windows with interior mapping. Trace the view through each pane into a virtual
room so its back wall and furniture shift behind the frame. Seed the curtains, furniture, light colour and
occupancy by window. Leave some rooms unlit.
Move past the facade and back. Check that furniture shifts behind fixed window frames and each room keeps its identity.
```

### 19. Motion blur at speed
```
Build a sense of speed from the vehicle's movement. Streak nearby road markings and scenery most at the sides
of the frame, and blur the spinning wheels. Keep the bodywork, distant road, hazards and HUD sharp. Respect
reduced-motion preferences.
Accelerate, brake to a stop and pan in place. Blur should rise with speed and vanish at rest, even as the camera turns.
```

### 20. Bevels and chipped edges
```
Give exposed edges on crates, walls and steps a narrow bevel that catches a sliver of light. Try 2–3% of the
local part's width as a starting point, capped for thin pieces and large structures. Chip a few exposed corners
on aged wood or stone. Preserve the silhouette and collision bounds.
Sweep a light across the edge. Look for a travelling highlight, flat faces and corners that still read as solid.
```
