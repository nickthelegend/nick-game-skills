# Project and asset integration

## Protect scene identity

- Locate scripts using a field and check the prefab asset, variants, scene instances and runtime spawners separately. Fix shared values at the intended source. Inspect overrides before applying them back to a prefab. Reopen a second instance to catch unintended changes. [Prefab editing](https://docs.unity3d.com/6000.0/Documentation/Manual/EditingInPrefabMode.html)
- Move assets inside Unity or move their `.meta` files with them. Commit the generated metadata for new assets and folders alongside assets. Never regenerate a missing GUID blindly. Recover the original from version control where possible. Exclude generated Library, Temp, Logs and build output. [Asset metadata](https://docs.unity3d.com/6000.0/Documentation/Manual/AssetMetadata.html)
- For a serialized field rename, preserve old values with `[FormerlySerializedAs("oldName")]` from `UnityEngine.Serialization`. A type or data-layout change may require migration. Test an existing scene, a fresh instance and an old save. Save-game schema versions are independent from Unity field names.
- Use an Editor-only assembly for tooling. In a default project place editor scripts under `Editor/`, as Tideglass does. In an assembly-definition project, check parent assembly scope, Editor-only platform selection, runtime references and any package defines. Keep `UnityEditor` dependencies out of player assemblies.
- Automate repetitive content through Editor APIs. For interactive edits record Undo and preserve prefab overrides. For generation target a fresh location, save the scene, reopen it and verify references. Do not hand-invent scene YAML IDs. [Scene creation](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/SceneManagement.EditorSceneManager.NewScene.html) · [Scene saving](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/SceneManagement.EditorSceneManager.SaveScene.html)

## Choose the rendering path

Inspect project Graphics and target Quality settings together. Preserve the existing pipeline. For new work compare [supported features and target hardware](https://docs.unity3d.com/6000.0/Documentation/Manual/choose-a-render-pipeline.html).

| Direction | First production check |
|---|---|
| Pixel or illustrated 2D | Match sprite pixels per unit and pivots. For [URP 2D](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/2DRendererData-overview.html) verify the camera uses a 2D Renderer and lit sprites react to the intended lights. Check sorting at overlaps and test seams while scrolling. |
| Stylized 3D or broad device range | In [URP](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/urp-introduction.html), establish silhouette and lighting at native target size. Measure the cost of depth and opaque textures, extra lights, renderer features, overdraw and shadows independently. |
| Realistic high-end 3D | Consider HDRP when the target and budget support it. Set credible scale, exposure and sky first. Match albedo, roughness or smoothness and normal conventions. Compare reflection probes, screen-space effects and volumetrics in motion at the worst camera angle. |
| Existing Built-in project | Retain working shaders. If a migration is requested, test a duplicate representative scene first. Inventory custom shaders, transparent effects, decals, lights and post-processing before any bulk converter. |

For a pink material, compare the shader and active pipeline on both the working and failing platform. Read shader compile errors and inspect player variant stripping before re-exporting art.

## Bring a character into play

Import a single test asset against a measured reference cube. Verify axes, pivot, bounds, normals, material slots and a turn under side light. Check clip ranges, loop seams, Avatar and rig type. Set feet on a known flat surface, then test slopes, landings and a moving platform. Compare model displacement with the collider to detect double motion. Bake or stream larger environments only after the smallest representative room meets the target frame and memory budget.

Separate reusable definitions such as an item price or attack curve from mutable session state. Release addressable handles and unsubscribe from events when their owner leaves. Re-enter Play Mode twice with the project's reload options to catch stale static state. [Domain reload behavior](https://docs.unity3d.com/6000.0/Documentation/Manual/domain-reloading.html)
