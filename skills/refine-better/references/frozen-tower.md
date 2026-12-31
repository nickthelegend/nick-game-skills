# Frozen radio tower

## Original prompt

```text
Connect Blender via MCP and transform this scene into an ultra-realistic AAA first-person survival climbing sequence on a frozen radio tower high above the clouds.

Prioritize visual fidelity. Replace primitive geometry with detailed assets, use 4K–8K scanned PBR materials from Poly Haven, micro-displacement, ambient occlusion, chipped red and white paint, rust, edge wear, layered frost, wind-grown rime ice, icicles and physically accurate wet metal reflections.

Build a towering steel lattice mast with an icy ladder, bolted flanges, cables, guy wires and glowing red beacons. Surround it with a night sea of volumetric clouds, giant storm cells lit from inside by lightning, a faint orange glow on the horizon, dense fog and a horizontal blizzard.

Use a highly detailed rigged climber in first-person view: snow-covered gloves, an orange storm jacket with realistic cloth simulation, harness, rope and boots. Animate heavy, exhausted climbing with finger-by-finger grip and hand and foot IK. His hand slips off an icy rung, his body drops and swings, the camera looks straight down into the abyss, then he slowly reaches back and grabs the rung again.

Implement a wide helmet-mounted camera with natural head inertia, wind shake and tower sway. Add breath steam torn away by the wind, ice breaking off under the gloves, a headlamp beam catching the snow and snowflakes hitting the lens.

Cycles, 256 samples, adaptive sampling, OIDN, AgX, cinematic color grading, indirect lighting, contact shadows, subtle motion blur, 1440p, 60 FPS, 14 seconds.

Render test frames, critique every unrealistic detail and iteratively refine the scene. Eliminate flat lighting, repetitive textures, plastic materials, stiff hands, sudden jerky motion and procedural-looking geometry.
```

## Suggested timing

At 60 fps, frames 1 through 840 give exactly 14 seconds. These ranges leave more time for the recovery than the drop.
Adjust the beats to suit the rig and the existing action.

| Frames | Action | Look closely at |
|---|---|---|
| 1–240 | Climb two rungs, hesitate and exhale | One hand bears weight as the other reaches. Boots clear each rung. The lamp reveals windblown snow against the black steel. |
| 241–330 | Test the ice and lose the grip | Load the palm, shear off ice, then peel the fingers free. Keep the rung, glove and fragments in the same light. |
| 331–420 | Drop until the tether catches | Release any remaining holds that would overextend a limb. Use the visible slack to determine the fall distance. Show tension in the harness before the helmet rebounds. |
| 421–540 | Swing away and look straight down | Swing about the attachment point. Keep a boot, some ladder or the taut rope in frame to give the cloud deck a scale. Let the view settle long enough to read the drop. |
| 541–750 | Swing back, reach and catch | Bring the rung into arm's reach on the return arc. Close the fingers in sequence. Let the shoulder take load before the body rises. |
| 751–840 | Find a foothold and recover | Show the boot seating, rope tension easing and breathing returning. Keep the next rung visible. |

## Details that sell this shot

- **Structure.** Build a bolted section with real plate thickness, gussets, washers, cable clamps and welds. Reuse sections up the mast. Vary paint loss and ice according to exposure. Attach the rung targets, fixtures and tether anchor to the swaying structure.
- **Ice and metal.** Expose steel under chipped enamel. Let rust follow drains and bolt heads. Use a thin reflective water layer on worn contact points. Grow rime towards the wind, hang icicles under drip edges and dislodge brittle ice where the glove slips.
- **Storm.** Establish one wind direction for snow, breath and cloth. Separate the low cloud deck from local fog. Place lightning inside a storm cell so its silhouette lights from within. Keep the orange horizon faint and the red beacons readable between flashes.
- **Helmet.** Give the headlamp and lens the same parent. Let nearby flakes cross the beam and a few stick briefly to the lens. Use a small delayed response to the torso, then a deliberate downward glance. Keep the grip visible through shake and motion blur.

## Frames worth comparing

Start with frames 120, 315, 380, 490, 725 and 820. Move the samples to the actual contacts after blocking.
Scrub either side of the slip, the loaded tether and the catch. Watch the whole preview at normal speed for
popping joints, sliding fingers, cloth clipping, foot or camera jumps and flicker in the clouds.
