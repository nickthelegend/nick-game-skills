# From working art to the game camera

## Model once, test the export early

Block out one prop with a known dimension. Compare it to the actor and collider at the closest and farthest gameplay distances before building variants. Put moving parts on their true pivots, name sockets used by code, and check alignment again after export. Keep the source file separate from delivery copies. Track source, creator, usage rights, edits and attribution with each imported asset.

If [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) is already connected, inspect the current scene first, work in a named collection and review the result from both the game camera and a side view. The same steps work in Blender directly. A useful request for a ride game follows.

> Inspect the scene units and locate the bike axle. In a new collection build a 0.68 m diameter front wheel with a hub pivot and separate brake disc. Show the side profile against the existing fork, then rotate the wheel through a turn. Preserve the bike and export only the new parts to a fresh GLB.

Test the GLB with the game's loader. Check forward direction, scale, axle position, clip names, material response and child transforms before making more parts.

## Find the expensive part

Inspect a baseline and an alternative with the project's [glTF Transform CLI](https://gltf-transform.dev/cli). Example commands assume the executable is on the path and the output name is unused.

```sh
gltf-transform inspect wheel.glb
gltf-transform meshopt wheel.glb wheel-packed.glb
gltf-transform inspect wheel-packed.glb
```

- **Geometry transfer dominates.** Compare compressed bytes including the decoder, cold load and decode time. For Meshopt compression, configure the matching decoder before loading. In Three.js use [GLTFLoader.setMeshoptDecoder](https://threejs.org/docs/pages/GLTFLoader.html). Confirm the production build serves it.
- **Too many small primitives.** Combine compatible static parts inside cullable sections. Instance repeated props. Preserve individually animated nodes, attachment points and gameplay names. Inspect draw calls in the game.
- **Geometry processing dominates.** Try [meshoptimizer](https://github.com/zeux/meshoptimizer) simplification on a distant model. Compare the outline at the actual switch distance, especially thin rims and gaps. Compression and triangle reduction solve distinct problems.
- **Textures dominate.** Estimate footprint at the nearest view. A 2048 px texture over 4 m supplies 512 texels/m before UV waste. If a metre spans 900 pixels, add local detail where needed. For distant props reduce dimensions. A 2048² RGBA8 texture takes 16 MiB before mipmaps when decoded uncompressed, even if its download is small.

## Make the surfaces hold together

1. Fix exposure while comparing assets. Check light direction against a neutral test object. Give polished materials something plausible to reflect. Use contact shadows to connect the player and ground. Check the shadow in motion at the edge of its coverage.
2. For glTF, treat base color and emissive RGB as sRGB. Keep normals, roughness, metalness and occlusion as data. Check the loader before overriding its texture settings. Light in linear space and convert for display once. [Three.js color management](https://threejs.org/manual/pages/color-management.html)
3. On oblique ground, compare mipmapped anisotropic sampling with the current filter. Break visible repeats with broad terrain variation, then add fine detail only near the camera. Fade procedural grains as their projected size drops below a pixel. For a shader with world position `p` and feature width `w` in the same units, try `1.0 - smoothstep(0.5, 1.0, max(length(dFdx(p)), length(dFdy(p))) / w)` for positive `w` in a fragment shader. Check the difference while moving.
4. For a Three.js scene using [postprocessing](https://github.com/pmndrs/postprocessing), compare a direct render to the composer at matching exposure. For HDR use supported high-precision intermediate buffers, renderer `NoToneMapping` and a final `ToneMappingEffect`. Keep the HUD out of scene bloom. Disable an effect on weaker devices if it costs more frame time than the visual gain warrants.

## Build depth with a small plant library

Generate distinct crown profiles from fixed seeds with [EZ Tree](https://github.com/dgreenheck/ez-tree) or use the project's existing plants. Build variants off the gameplay path. Cluster species by soil and slope, reserve openings around cues, and instance by region. Vary age and orientation within each cluster.

Use projected size when choosing between branches, simplified crowns and distant color masses. Keep crown value and coverage stable between them. Delay transitions slightly when moving back across a boundary to prevent repeated switching. Anchor roots to the terrain sampler. Drive trunk, tips, grass and particles with the same gust, weighting motion by height.

Drive the route both ways. Watch for roots in midair, cutout leaves vanishing at distance, shadows popping behind the camera, and foliage hiding turns. Compare a dense section against a clearing at the same render size and on the same hardware before changing the quality preset.
