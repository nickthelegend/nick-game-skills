# Engine integration

## Jolt in JavaScript

The [drop example](../assets/jolt-drop/drop.mjs) pins `jolt-physics` and uses its default entry with embedded WebAssembly. Await initialization once before the first physics tick. For an optional crash effect, prepare the module in advance and keep a short animated fallback if loading fails. If using a separate WASM build, check its URL under the deployed base path. See [package entry points](https://github.com/jrouwe/JoltPhysics.js#installation).

1. Assign object layers and enable each pair that should interact. Map object layers to broad-phase layers. If the floor is visible but everything falls through, first inspect the pair filter, layer mapping and world coordinates.
2. Build static geometry around the playable area. Create dynamic convex bodies with correct half-extents and masses. A mesh's origin can differ from its centre of mass. Match the transform you sample to the pivot you draw.
3. Call `world.Step(dt, 1)` once per fixed tick in this example. Copy numbers out of returned vectors before another call can reuse the wrapper. For fast translation use `EMotionQuality_LinearCast` selectively. Jolt casts at the starting orientation, so test long spinning shapes separately. [MotionQuality.h](https://github.com/jrouwe/JoltPhysics/blob/master/Jolt/Physics/Body/MotionQuality.h)
4. Release temporary values after copying. The world owns the filter interfaces. A body holds a reference to its shape. Keep an explicit reference for a pooled shape that must outlive its last body. Remove constraints and bodies before destroying bodies through their interface, then destroy the world. Check the [binding's ownership rules](https://github.com/jrouwe/JoltPhysics.js#memory-management) when adding a type.

## Rapier character movement

Choose the [2D or 3D package](https://rapier.rs/docs/user_guides/javascript/getting_started_js/) matching the scene. Keep a small positive offset and start with a capsule or box. For a position-based kinematic 3D body, supply gravity and desired velocity in world units per second. Apply the correction before the single shared world step.

```js
controller.computeColliderMovement(collider, {
  x: vx * dt, y: vy * dt, z: vz * dt
})
const move = controller.computedMovement()
const p = body.translation()
body.setNextKinematicTranslation({
  x: p.x + move.x, y: p.y + move.y, z: p.z + move.z
})
const grounded = controller.computedGrounded()
```

Keep the world's time step equal to `dt`. Put slope limits in radians. Start without autostep, test a curb and a ledge, then constrain step height and minimum landing width. Snap to ground can mask a bad jump if applied during launch. Test moving supports before adding your own velocity compensation. [Character controller guide](https://rapier.rs/docs/user_guides/javascript/character_controller/)

## Static mesh queries in Three.js

Build a tree once on a simplified collision mesh. With `MeshBVH`, assign `mesh.geometry.boundsTree = new MeshBVH(mesh.geometry)` and `mesh.raycast = acceleratedRaycast`. Use a dedicated Three.js raycaster with `firstHitOnly = true` when only the nearest surface matters. Keep decorative geometry outside its target list. [three-mesh-bvh usage](https://github.com/gkjohnson/three-mesh-bvh#use)

Direct BVH queries require local coordinates. Update world matrices, transform the query with the inverse world matrix, then transform hit points back and normals with the normal matrix. Bake nonuniform scale into collision geometry before sphere queries. Refresh the tree when vertices deform and rebuild on topology changes. A ray can miss a ledge supporting the foot of a capsule. Use a volume sweep when clearance matters.
