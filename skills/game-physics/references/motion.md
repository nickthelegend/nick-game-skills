# Jump, grip, landings and camera

Use these as starting models. Substitute the game's units and measure the resulting trajectories in its own integrator.

## Jump from target dimensions

Choose height `H` and time to apex `T`. For positive Y up, initial vertical speed is `2H/T` and constant acceleration is `-2H/T²`. A 1.8 m jump in 0.4 s starts at 9 m/s with −22.5 m/s² acceleration. At a steady horizontal 5 m/s, equal-height flight covers roughly 4 m. Leave space on both edges for the player to react. Test a held jump, a tap, a low ceiling and a late press.

For a forgiving platformer, start with a 90 ms grace period after leaving a ledge and a 100 ms input buffer before landing. Convert to ticks. Consume the buffered press and invalidate grace on launch. Only restore grace after a fresh supported landing. For a tighter game shorten one window and replay the same near-miss.

## Ground contact and landings

1. Cast a foot-sized shape along the displacement. For a custom controller, move to the earliest hit minus a small skin, project the remaining inward motion off the hit normal, then sweep the remainder again with a bounded iteration count.
2. For a candidate surface with unit normal `n` pointing toward the player, require `dot(n, up) >= cos(maxSlope)` for support. Ignore sensors. Use a short ground probe for descending seams only while recently supported and moving toward the surface. Do not snap across gaps or during launch.
3. Use the **pre-solve** relative velocity at the contact point. For rotating supports include `angularVelocity × (contactPoint − centreOfMass)`. With `relative = playerVelocity − supportVelocity`, incoming speed is `max(0, -dot(relative, n))`. This distinguishes fast parallel motion from a hard landing. Save tangential speed separately for skid and tyre effects.
4. Emit a landing event on the transition into support. Merge contacts from the same impact before playing a sound or deducting health. Test diagonal walls, rotating platforms and step seams. A slide along a wall should never refill jumps.

## Ride and steering

Sample collision, wheel height and visible ground from the same route or bake. At a crossing, use previous route progress to disambiguate closely spaced segments. On sharp stairs sweep a wheel with radius instead of sampling only the point below its centre.

- For a flat turn of radius `R`, the lateral acceleration required is `v²/R`. At 12 m/s on a 16 m curve the rider needs 9 m/s². With a 6 m/s² grip budget, aim below `sqrt(6 × 16) ≈ 9.8` m/s. Check braking distance before the bend using `(entrySpeed² − targetSpeed²) / (2 × deceleration)` for constant positive deceleration.
- In a simulation, let braking and cornering compete for available grip. On a slope project gravity along the tangent. Preserve takeoff velocity at a crest and restore steering authority as tyres regain contact.
- In an arcade ride, tune a separate assist for low-speed turning or air control. Ramp digital steering toward a target with `axis += (goal - axis) * (1 - exp(-dt / tau))`, where `tau` is seconds to reach about 63% of a step. Test a quick reversal and idle drift on a controller. Keep direct mouse look separate.

## Crash and recovery

A short keyed tumble often reads best at small screen size. For an articulated crash, fit capsules to the current skeleton, constrain knees and elbows in their local bend planes and exclude adjacent body pairs that overlap at rest. Seed each limb with the motion of its centre from the last two poses. Use inherited momentum before adding any impulse. Apply physics transforms to bones through the parent inverse and the stored body-to-bone offset.

Keep collision chunks alive for the entire fall. Track a recent safe pose only after stable support and a clear respawn volume. On recovery clear old contacts, inputs and stale velocities, restore the checkpoint, then snap the camera. Offer a quick retry. Test a fall as a chunk unloads and repeated skips during the first crash tick.

## Camera

Follow an interpolated target with a small look-ahead based on travel direction. Sweep a sphere from the target to the intended eye point, shorten the boom immediately on obstruction, and ease outward once clear. Test near-plane corners against narrow obstacles. Decouple horizon roll from suspension movement. In reduced-motion mode limit camera bob, shake and speed-driven field-of-view changes. Verify that the next hazard stays visible through a hard turn and at the apex of a jump.
