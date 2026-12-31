# Playable briefs and production prompts

Pick a brief and replace its nouns, stakes and art direction. For an existing project, add the relevant change prompt to the current task. Keep the user’s constraints above these examples.

## Whole games

### Jet-ski race

> /game-studio Build an original jet-ski race through a tidal harbor for desktop and mobile browsers. Use Three.js for the world, Rapier for hull collisions, postprocessing for restrained bloom and color, and ZzFX for short effects. Reuse compatible project code and check upstream licenses before adding packages. Give me rolling waves that lift the hull, drifting spray, a third-person chase camera, a limited nitro boost, AI rivals and a local best-times leaderboard. The outside channel is longer but carries more boost. Show the next gate from both routes.
>
> Start the production build in a browser. Finish a race with keyboard and touch, miss a gate, hit a pier at full boost and restart while steering. Verify the clock and saved results. Capture the fork, collision and finish, and measure frame times through the busiest spray. Fix the worst issue and replay the same run. Deliver the shareable web build, controls, notices and evidence. Tell me which devices you actually tested.

Follow the [race integration and release checks](reuse.md#jet-ski-integration). For a copy that opens directly from disk, add “Prove the game works with only the exported HTML file in a fresh folder and the network disabled.”

### More game ideas

**Realistic 3D · Last ferry**

> Build a playable downhill courier ride on a rainy coastal road. Deliver a sealed parcel before the ferry leaves. Braking protects the parcel on cobbles but costs time. Put the ferry light in view on the first bend and reveal a short, risky boardwalk on the second. Use wet stone reflections, readable road edges, a damped chase camera and tire sounds that cut on takeoff. Include keyboard and touch controls, a recovery point and instant retry. Replay a clean run and a late delivery. Inspect screenshots approaching the fork and landing on the pier. Deliver the tested local build.

**Painterly 2D · Paper weather**

> Pilot a folded glider between rooftop gardens. Press to fold and dive, release to unfold and catch an updraft. Deliver three seeds in order without tearing both wings. Teach the first thermal over a forgiving roof. Paint the city in layered indigo washes with warm paper edges and wind ribbons that show direction. Keep all hit shapes readable at phone width. Demonstrate a full delivery, a missed roof, a pause mid-dive and a retry.

**Pixel puzzle · Wick keeper**

> Make a turn-based lantern puzzle on a 9 by 7 grid. Each step melts the tile behind you. Light both lamps and get back to the jetty. Use chunky ink shadows, amber flames and cracks that communicate the next collapse without relying on hue. Provide keyboard and tap movement, undo and restart. Show the shortest legal path for each level in the tests. Keep hints optional.

**Stylized tactics · Salt orchard**

> Build a small hex strategy game about sheltering saplings from a moving salt front. Each turn choose between planting a windbreak or hauling water. Show the next wind direction before commitment. Use matte ceramic terrain and carved icons. Finish after six storms and score surviving trees. Include a fixed seed, legal move previews, undo before commitment and two competing strategies tested on the same map.

**Cozy sandbox · Pocket observatory**

> Make a quiet tabletop star garden. Drag lenses to split beams and grow glass flowers. Each bloom changes the shadow it casts. Give the glass a pale reflection, keep beams legible against charcoal and make new growth easy to spot with motion reduced. Offer snap, rotate, undo and local save. Reopen a saved arrangement and prove the same flowers return. No timer or forced failure.

**High-speed arcade · Relay diver**

> Build a one-button diving game with graphic silhouettes. Hold to steer deeper, release to rise. Route through three signal gates to recharge your oxygen. Each pickup narrows the next gate but extends the trip. Show upcoming gates on a small screen, keep warning sounds paired with visible cues, and let the player retry with one press. Test a missed gate at maximum speed.

## Native engine briefs

**Unreal Engine 5 · Thunder shelf**

> Build a third-person rescue route across a storm-damaged mountain station. Use a dedicated map. Keep the existing character input and camera. Expose bridge timing and checkpoint placement to a Blueprint designer. The player can brace against gusts or sprint to the next shelter. Telegraph gusts in the cable tension, sound and a contrasting pennant. Stage the first shelter so a new player can see the route without a floating arrow. Test a fall during a gust, respawn and a clean crossing. Compare the most crowded view on high and low settings and boot the cooked map in a Development package.

**Unity 6 · Drift courier**

> Build a stylized harbor courier game for landscape touch and keyboard in my Unity project. Keep my active pipeline. The player drifts around a buoy to charge a short boost. Show the charging arc in the water and with a HUD shape. Put handling values in editable data and create a reusable buoy prefab. Keep effects out of collision decisions. Test a boost on the last valid tick and a restart while turning. Check the first scene in the selected Build Profile, then profile one complete route on the target.

**Godot 4 · Bell foundry**

> Make an original pixel platformer about carrying a heavy bell through a foundry. A light jump reaches a ledge, a loaded jump cracks a floor. Telegraph the different surfaces before the first irreversible fall. Give level designers reusable scenes for hinges and lifts. Drive one loss and one successful delivery in a headless scene test. Verify the same landing at two viewport sizes and open the exported build.

## Ten engine exercises

These extend the [original nick-skills prompts](https://github.com/nickthelegend/nick-skills/blob/4a61c66daa6f5f968585c2cb60f7fb69a6ea412f/skills/game-making-skill/references/prompts.md) with evidence requirements. Keep the installed version and existing project layout.

| Tool | Prompt |
|---|---|
| Godot | Let a forest spirit hop across nine logs and collect fireflies. Measure horizontal range from the jump controller, size each required gap below it, and test a buffered jump and a water reset. |
| Three.js | Hide a mountain lake behind a crest and reveal it through the trees during a run. Ease the lens over distance. Capture just before, at and after the crest without taking control away. |
| Rapier | Add swimming drag and buoyancy that eases near the surface. Release input eight metres down. Trace depth and vertical velocity through surfacing, then test against a wall. |
| Babylon.js | Light a flooded cave with a moon shaft and emissive blue fungi. Check the route with bloom disabled and compare the water reflection against the real exit. |
| Blender | Model a fallen tree with arching roots and moss. Keep the walkable top aligned with a simple collider. Export GLB, reimport, and measure its size and clearance beside the actor. |
| PixiJS | On acorn pickup flash gold at the edge and pulse the count. Bind it to one pickup event. Collect three in quick succession and verify the total and the reduced-motion version. |
| Bevy | Seed wildflower patches beside a winding trail. Share mesh and material handles. Assert that the nearest flower stays outside the walkable corridor and repeat with the same seed. |
| React Three Fiber | Build a cliff with five layers of misty peaks. Keep frame updates outside React state. Move from foreground to overlook and check memory after remount. |
| Drei | Ease a glider camera through a bank, preserve the horizon in reduced motion and check lens clearance near a cliff. Keep a single camera owner when controls mount or unmount. |
| PlayCanvas | Boost a glider on forward crossings of glowing rings. Intersect each swept segment with the ring plane and check aperture distance. Test a fast pass, a miss, a reverse and a repeated overlap. |

## 3D realism and Blender shots

Use the [20 realism prompts](../../game-realism/references/realism.md) individually or together. Each includes a check in motion. The numbers follow the [illustrated examples by @cryptowluha](https://x.com/cryptowluha/status/2138267182588911958).

> /game-realism 1 18 19 Give my city race wet asphalt, believable rooms behind windows and a sense of speed. Preserve the handling. Compare the same corner at rest and at full speed.

> $game-realism 3 5 7 Give my island clear shallows, hazy distant cliffs and backlit palm leaves. Keep the reef hazards visible from the boat.

For an offline cinematic, use [refine-better](../../refine-better/SKILL.md). Its [frozen tower prompt](../../refine-better/references/frozen-tower.md) includes a 14-second shot plan, contact checks and suggested frames to inspect.

> /refine-better prompt

> $refine-better Keep my existing Blender shot. Fix the climber's slipping boots and stiff grip, then compare the same frames before and after.

## Narrow change prompts

- **Feel.** Replay a missed input on the same seed. Trace press, acceptance, first visible response and outcome. Tune one variable. Compare before and after and keep the regression test.
- **Look.** Capture the approach, most crowded action and result at phone and desktop sizes. Mark where your eye goes first. Fix the visual cue that competes with the next decision and capture the same frames again.
- **Sound.** Map the most important action to a single sound and a visible response. Test mute before start, resume and repeated collisions. Explain which sounds are generated and which are licensed.
- **Speed.** Record median, p95 and worst frame interval in a busy section. Isolate pixel cost from simulation and draw submission. Apply one measured fix and repeat the same run.
- **Port.** Transfer one encounter to the target engine. Write down axes, units, timestep and input mapping first. Match the input trace and outcome before matching decoration.
- **Release.** Stage only runtime files and required notices. Test a cold load at the hosting prefix and a late resource request. Report the largest files, controls and any test gaps. Prepare a deploy command for the intended environment and keep publication within the request.
