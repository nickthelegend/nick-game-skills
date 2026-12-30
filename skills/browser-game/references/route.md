# A course that both rider and renderer understand

## Shape the line

Use metres, seconds, +Y up and -Z initial forward. In `route.js` a segment holds plan length, total turn in degrees, grade as rise over run, kind and an optional name. Put signs, triggers and tests relative to named landmarks. Code that stores a copy of the jump distance will silently drift after an edit.

- Integrate curvature to get heading, then integrate the heading to get X and Z. Accumulate grade for height. Smooth joins over a few metres while preserving deliberate takeoff lips and gaps.
- `at(s,t)` gives a point at course distance `s` and lateral offset `t`. Its height is the centerline height. Ask `ground(x,z)` for terrain away from the road. `locate(x,z,lastS)` searches near the previous distance to avoid swapping to a neighboring bend. For bridges and stacked paths, include level or height in the query.
- The starter's start marker is at 8 m and the finish at 873 m. Count 865 m of route between them. Plan length is distinct from the actual 3D distance traveled. Align timekeeping and progress with the same pair of markers.
- Generate the surface, contacts, props and camera bounds from the same data. Check `locate(at(s,t))` round trips near both edges and segment joins. On stepped surfaces sample axle height with a rolling circle rather than treating a wheel as a point.
- Put a forgiving stretch before the first forced turn. At speed `v`, cue distance must cover reaction time and the distance needed to slow down. A first approximation is `v * reaction + max(0, (v² - target²) / (2 * braking))`. Then replay the actual downhill approach. Use relief after the most demanding combination.

## Make it steerable

At each fixed tick consume intent once, then step velocity and contacts. The starter uses 240 Hz for wheel contact and accumulates remainders. Test the appropriate rate on your project before adopting it. Apply an exponential response `1 - exp(-rate * dt)` for camera damping. Avoid filtering aim through the chase camera.

- Steering becomes a choice when speed and grip limit turning. With curvature magnitude `k` and lateral acceleration budget `a`, a first target speed is `sqrt(a/k)` on a bend. Keep the straight-line case finite. Sample several points ahead for braking.
- Show jump charge in the pose. Give a visible cue far enough ahead to charge, including the reaction interval. On landing, use velocity toward the surface normal for severity. Test an early release, a late release and no jump at all.
- For a chase rig, ease toward the next heading and keep the horizon stable while banking the actor. Retract the boom on obstacles and restore slowly when clear. Snap on respawn. Test an abrupt reverse, a tunnel and the narrowest portrait viewport.
- Prefer a fast, legible reset for small games. For physical crashes, seed bodies from the displayed pose and its velocity, constrain joints, use local collision geometry and transfer control back at a known safe checkpoint. Keep the ordinary controller inactive during the crash.
- On a new course, test the pilot plus imprecise human inputs near the edge of success. The pilot may know future curvature. A person has only the signs and the view.
