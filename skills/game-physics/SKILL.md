---
name: game-physics
description: Implement and tune game movement, collisions, character and vehicle controls, crash recovery or physics-driven camera behavior. Use for jumping, steering, unstable contacts, tunneling, uneven frame rates, Jolt, Rapier and mesh queries.
---

# Game physics

Start from one reproducible maneuver. Capture its inputs and the result that feels wrong, such as a jump falling short by half a tile or a bike launching off a seam. For new work, choose a target the player can feel, such as “release the brake at this marker and clear the next turn.” Keep a trace before tuning.

## Pick who moves each object

Preserve a working engine and its simulation loop. Choose the smallest model that makes the maneuver believable.

In Unreal, Unity or Godot, begin with the built-in movement and physics components in that project. Reuse the timing and contact experiments below with the engine's own physics step. A character controller, animation root motion and a rigid body need an explicit handoff if they control the same actor. Use the standalone Jolt example for a separate experiment when useful.

| Need | Approach |
| --- | --- |
| Precise jumps, dashes, lane changes or assisted steering | Own the velocity curve in a small controller. Sweep its collider along each displacement. |
| Broad terrain queries or an obstructed chase camera in Three.js | Use a surface function or [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) for complex meshes. Resolve the response yourself. |
| Walkable slopes, steps and moving platforms | Use the engine's character controller or [Rapier](https://rapier.rs/docs/user_guides/javascript/character_controller/). Feed desired displacement and apply the corrected motion once. |
| Stacking, suspension, hinges or a crash with articulated limbs | Use a rigid-body solver such as [Jolt Physics](https://github.com/jrouwe/JoltPhysics) with [its JS bindings](https://github.com/jrouwe/JoltPhysics.js) for web projects. |

Give each transform one writer per mode. On a crash, hand the animated pose and velocity to the solver. On recovery, remove the crash bodies before restoring the controller. For API details and ownership, read [Engine integration](references/engines.md).

## Separate input, simulation and drawing

- Record units, world axes, gravity and collider origins. Draw colliders, support normals, contact points and intended versus corrected motion over the real view. Resolve scale or pivot errors before tuning friction.
- Queue button edges until consumed once. Sample held axes every tick. Accumulate pointer deltas once per report, without multiplying by elapsed time. Clear held input on lost focus. Record commands by tick for replay.
- If the engine lacks a fixed tick, adapt [clock.mjs](assets/jolt-drop/clock.mjs). Start at 60 Hz, measure motion per tick against obstacle thickness, then test sweeps, smaller steps or selective continuous collision detection. Carry leftover time between frames. For offline play the adapter bounds catch-up and reports discarded ticks. For authoritative replays advance by exact tick count.
- Before each step copy the current pose to the previous pose. Draw between them using the returned `alpha`, with linear position interpolation and quaternion slerp. Keep direct look input responsive. On teleport or resume reset timestamps, clear the clock remainder and align both poses.
- Tune one aspect at a time using [Jump, grip, landings and camera](references/motion.md). Keep gameplay timers in the simulation. Drive effects from its events.

## Run the Jolt example

In a writable copy of [assets/jolt-drop](assets/jolt-drop/) with Node 22 and npm, run the following commands.

```sh
npm ci --ignore-scripts
npm test
npm start
```

The headless example drops a sphere onto a thin slab, exercises high-speed contact and checks cleanup of a WebAssembly world. Reuse [drop.mjs](assets/jolt-drop/drop.mjs) for a minimal world and [drop.test.mjs](assets/jolt-drop/drop.test.mjs) for regression patterns. The clock alone has zero dependencies.

## Prove the change

Replay the same tick commands and seed with slow, fast and irregular drawing. Compare the first differing tick, peak height, braking distance, landing speed or number of impacts. Compare across devices with explicit tolerances. Fixed steps alone do not establish cross-platform determinism.

Exercise the worst approach angle, thinnest wall, edge of a platform and a restart during contact where relevant. Check for duplicate effects, stuck controls, growing body counts and a camera sweeping across the map. Report the before/after measurement, engine build and remaining manual feel checks.
