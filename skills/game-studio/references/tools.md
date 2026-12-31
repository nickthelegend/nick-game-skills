# Choose tools by the problem they solve

Existing projects keep their renderer and lockfile. For new work choose one engine and only the supporting tools you need. Inspect `npm view PACKAGE peerDependencies`, pin compatible versions and commit the lockfile. Check examples at the chosen tag when APIs differ.

| Project | Start with | Extend when needed |
|---|---|---|
| One-thumb game, daily puzzle | Canvas 2D + plain modules | PixiJS for sprite volume, Phaser for scenes, animation and collisions |
| First-person trail, driving, flight | Three.js + pure JS movement + DOM HUD | Jolt for loose bodies, mesh BVH for terrain queries |
| React application | React Three Fiber + Three.js | Drei for loading and instances, Rapier for bodies |
| Editor-driven web world | PlayCanvas or Babylon.js | Inspect first load and low-end behavior before adding effects |
| High-detail 3D world, Blueprint design or a native C++ team | [Unreal Engine](https://dev.epicgames.com/documentation/en-us/unreal-engine/) | Measure lighting, geometry and streaming on the weakest target before expanding the map |
| Component-driven 2D/3D, C# team or a mobile build | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/) | Match render pipeline, input backend and Build Profile to the actual project |
| Lightweight 2D/3D, GDScript or open source editor workflow | Godot | Target-specific exports and scene checks |
| Rust simulation with many entities | Bevy | Cargo tests for systems, a renderer for the playable client |

Use [engine handoff](engines.md) for existing native projects, ports and proof requirements. Check current engine and third-party asset terms for the intended distribution.

## Reuse an existing system

For shaders and effects, generated maps, web engines, physics, input, multiplayer or single-file delivery, see [20 GitHub projects by task](reuse.md). It includes integration checks, license exceptions and a [jet-ski race brief](prompts.md#jet-ski-race). Seven projects overlap the lists below. The guide explains how to combine them without installing the entire catalog.

## The 24 tools from the game brief

The **ride** marker comes from the Down the Wall tool list supplied with the original brief. It identifies tools used in that project. Each tool here is optional. Check license and service terms before distribution. Popularity changes and is a poor performance test.

| Tool and source | When to use it | First check |
|---|---|---|
| [Claude Code](https://github.com/anthropics/claude-code) · **ride** | Implement a change in a local repo. Codex can use the same briefs. | Name permitted files and a reproducible acceptance test. |
| [Agent Skills](https://github.com/anthropics/skills) | Package reusable tasks and examples. | Verify a fresh project can follow relative paths. |
| [Vite](https://github.com/vitejs/vite) | Bundle npm imports, iterate and build static output. | Serve the production build at its actual URL prefix. |
| [three.js](https://github.com/mrdoob/three.js) · **ride** | Direct control over a 3D scene, materials and camera. | Match model scale to collision. Verify lighting with effects off. |
| [PixiJS](https://github.com/pixijs/pixijs) | Sprite batches, animation, rich 2D HUDs. | Inspect atlas filtering, draw order and pointer passthrough. |
| [Phaser](https://github.com/phaserjs/phaser) | A complete 2D loop with input and collision. | Restart twice and check timers and listeners. |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | Declarative scenes in React. | Keep per-frame transforms in refs, outside React state. |
| [Babylon.js](https://github.com/BabylonJS/Babylon.js) | Integrated web 3D, lighting, materials and inspection. | Set coordinate handedness before importing gameplay data. |
| [PlayCanvas](https://github.com/playcanvas/engine) | Component-based scenes with WebGL2 or WebGPU. | Test the fallback and mobile shader paths. |
| [postprocessing](https://github.com/pmndrs/postprocessing) | Compose measured effects in Three.js. | Check peer versions. Apply tone mapping once at the end of an HDR pipeline. |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) · **ride** | Rigid bodies, constraints, ragdolls. | Define collision layers, masses and the ragdoll handoff pose. |
| [Jolt for JavaScript](https://github.com/jrouwe/JoltPhysics.js) · **ride** | Use Jolt in a JS project. | Initialize once, measure WASM memory after teardown. |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | Accelerate queries against static meshes. | Transform queries into mesh space and invalidate changed geometry. |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | Direct an authorized Blender session. | Save a versioned scene and inspect the runtime export. |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | Simplify meshes and optimize geometry delivery. | Check silhouettes at viewing distance and confirm decoder support. |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | Inspect, prune and transform glTF assets. | Compare animation names, bounds and textures before and after. |
| [EZ Tree](https://github.com/dgreenheck/ez-tree) | Generate a family of tree silhouettes. | Reuse variants and check transitions while moving. |
| [howler.js](https://github.com/goldfire/howler.js) | Sampled loops, sprites and voice IDs. | Unlock after a gesture, stop the exact voice on restart. |
| [Tone.js](https://github.com/Tonejs/Tone.js) | Clocked, interactive original audio. | Use the audio clock and clear callbacks on scene exit. |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | Short procedural arcade effects. | Cap repeated hits and compare muted play. |
| [Playwright](https://github.com/microsoft/playwright) · **ride** | Program real input, observe state and capture evidence. | Prove start, a meaningful change and recovery. |
| [stats.js](https://github.com/mrdoob/stats.js) | Live frame counters during development. | Compare the same busy section, then remove the overlay. |
| [detect-gpu](https://github.com/pmndrs/detect-gpu) | Choose an initial quality level. | Allow missing data and correct estimates with measured frame time. |
| [Wrangler](https://github.com/cloudflare/workers-sdk) · **ride** | Deploy an authorized static build to Cloudflare. | Verify account, project, environment and output folder. |

## More tools from nick-skills

- [Godot](https://github.com/godotengine/godot) for editor-based games. Run `godot --path .` and test input mappings on the exported target.
- [Bevy](https://github.com/bevyengine/bevy) for Rust and ECS. Match examples to the Cargo lockfile. Run `cargo test` before `cargo run`.
- [Blender](https://github.com/blender/blender) for editable art, rigs and headless exports. Inspect the imported GLB beside a known scale object.
- [Rapier](https://github.com/dimforge/rapier) for character controllers and rigid bodies. Read resolved velocity back after contact.
- [Drei](https://github.com/pmndrs/drei) for React Three Fiber helpers. Check where environment textures are fetched. Host approved files locally for offline use.

See the [original React starter](https://github.com/nickthelegend/nick-skills/tree/4a61c66daa6f5f968585c2cb60f7fb69a6ea412f/skills/game-making-skill/starter) for a third approach and [the engine examples](https://github.com/nickthelegend/nick-skills/tree/4a61c66daa6f5f968585c2cb60f7fb69a6ea412f/skills/game-making-skill/examples) for small experiments. Those are separate projects with their own dependencies.
