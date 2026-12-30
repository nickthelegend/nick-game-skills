# Art direction and frame cost

## Make scale visible

Unreal gameplay commonly uses centimetres, +X forward, +Y right, +Z up. Confirm the project's actual conventions. Place a one-metre test cube, a player capsule and a doorway beside the first import. Inspect origin, transform, normals, material slots, simple collision, sockets and minimum viewing distance. For a rig, check skeleton compatibility, reference pose and the root bone before importing a whole clip library.

Use the editor importer appropriate to the engine build. Keep editable source art and license records outside the shipping content folder. When bringing content from another project, use **Migrate** with the dependency list visible, inspect name conflicts, then open the destination map and run a cook. Verify that assets loaded by string or soft reference are included by the project's cook or Asset Manager rules.

[FBX pipeline](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-content-pipeline) · [Asset migration](https://dev.epicgames.com/documentation/en-us/unreal-engine/migrating-assets-in-unreal-engine)

## Choose a lighting strategy

**Realistic · cliff road after rain.** Give the bend a readable outer edge and a distant landmark. Establish sky and sun, then compare the route in shade and in direct light. Hold exposure fixed while tuning. Make puddles interrupt the rough asphalt where water would settle. Check collision against the visible curb, wheel contact, reflection stability and the first view through the windshield. Restore intentional adaptation and test emerging from a tunnel.

For supported hardware, test Lumen in the intended renderer. Compare interior detail and moving reflections across quality tiers. Inspect Lumen visualization for gaps before adding fill lights. Evaluate Nanite on suitable detailed rock, architecture and props. Review geometry fallback, foliage overdraw, masked materials, world-position animation and shadows on the actual target. Nanite geometry cannot resolve a material or lighting bottleneck.

**Stylized · firefly ferry.** Use broad silhouettes with a stable value hierarchy. Give landing posts a distinct shape and reserve the brightest warm highlight for a reachable dock. Choose a controlled lit or unlit material family, simple contact shadows, restrained fog and a deliberate animation cadence. At the lowest supported quality, turn off bloom and verify the goal survives. For a mobile target, validate the actual mobile renderer and cooked device build before committing to desktop lighting features.

[Lumen performance](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine) · [Nanite geometry](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) · [Scalability](https://dev.epicgames.com/documentation/en-us/unreal-engine/scalability-reference-for-unreal-engine)

## Profile the same encounter

Define the hardware, resolution, upscaler, quality preset, map and route. A 60 Hz frame has 16.67 ms total. Warm the route once and keep first-use hitches as a separate trace. Run `stat unit` to distinguish Game, Draw and GPU cost. The threads overlap, so adding these numbers misstates frame time. Use Unreal Insights for a timeline and `stat gpu` where supported. Capture in a Development build outside the editor when possible.

| Symptom | Isolation experiment | Recheck |
|---|---|---|
| Game thread spikes at a crowd | Disable a cohort's tick or expensive traces temporarily. | AI response and animation sync in the densest encounter |
| Draw thread grows with vista size | Compare repeated meshes with instancing and inspect visibility. | Draw submissions, shadow coverage and missing props on a turn |
| GPU cost scales with pixels | Lower screen percentage in the same shot, then isolate reflections, shadows and translucency. | Fine outlines, aim cues and motion at native UI resolution |
| Hitch only at a new biome | Trace async loading, shader and pipeline creation and component registration. | Cold entry and reverse traversal with identical settings |
| Memory grows after restart | Count pooled actors, outstanding streaming handles and persistent UI references. | A second load after returning to the menu |

Change one expensive feature, rerun the same path and compare p95 and worst frame time alongside captures. Record any trade-off in clarity.

[Stat commands](https://dev.epicgames.com/documentation/en-us/unreal-engine/stat-commands-in-unreal-engine) · [Unreal Insights](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-insights-in-unreal-engine)
