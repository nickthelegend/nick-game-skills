# Godot rendering at play speed

Keep a working project's renderer unless a target or required feature demands a change. For new work, check [renderer support](https://docs.godotengine.org/en/stable/tutorials/rendering/renderers.html) at the selected engine version. Compatibility fits 2D, lower-end devices and web. Mobile suits simpler 3D on modern mobile GPUs. Forward+ is the desktop choice for advanced 3D effects. Preview on the target hardware before building an art pipeline around a feature.

## Realistic 3D

- Block a doorway, one character and a familiar prop at metre scale. Establish camera height, lens and near clipping. Reimport the first glTF model and check the visible pivot, skeleton, animation root, material slots and collision alignment. Keep scene-specific additions in a wrapper or inherited scene so the next import preserves them.
- Set the exposure and sky in `WorldEnvironment`. Pair a directional key with a readable ambient fill. Test contact under the feet in sunlight and shadow. Reserve directional shadow distance for the space in which players make choices.
- Start with one hero material. Calibrate roughness by highlight width against a reference. Treat albedo as color and metallic, roughness and normals as data. Check UV seams on a moving camera before adding decals.
- Bake stable geometry with `LightmapGI` when the target supports it. Check UV2, bake quality, movable actor lighting and reflection probes. For a dynamic world, compare the cost and availability of real-time global illumination on the chosen renderer. [Godot GI options](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/introduction_to_global_illumination.html)
- Read animation direction at the feet. Choose whether root motion or the controller advances the actor. Applying both produces drift. Match transition durations to input response and test a fast 180° turn beside a wall.

## Stylized and 2D

- For toon-like 3D, start with large light and shadow families, a deliberate silhouette and one gameplay accent. Test emissive objects with glow disabled. Keep the actionable shape recognizable at combat distance.
- In a [2D lighting](https://docs.godotengine.org/en/stable/tutorials/2d/2d_lights_and_shadows.html) setup, set the ambient floor with `CanvasModulate`, use local lights for decisions and add occluders only where shadows matter. Put the HUD on its own layer when it should remain unaffected.
- For vector or painted 2D, compare `canvas_items` with expanding layout at both aspect extremes. For pixel art, test a smaller internal viewport, integer scaling, nearest filtering, and camera motion one pixel at a time. Preserve fractional simulation coordinates. [Multiple resolutions](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html)

## Profile a real scene

Replay the same crowded view. Compare CPU and GPU timings in the profiler. Disable shadows, lower 3D render scale and reduce active agents in separate passes. For a GPU limit, inspect alpha overdraw and costly full-screen effects. For a CPU limit, check physics pairs, node churn and repeated path queries. Group static repetitions by region using MultiMesh so distant regions can be culled independently. Recheck at normal speed after each change.
