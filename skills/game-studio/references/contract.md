# Shared implementation contract

Use this when different people or agents own parts of the same playable scene. Keep it in the project when coordination warrants it. Fill it with real paths, units and assumptions.

```text
Promise / reference frame:
Target device / input / camera:
World units, axes, origin, collision layers, tick rate:
Map and rule functions that all systems must call:
Tick input:  { steer: -1..1, jumpPressed: boolean, jumpHeld: boolean }
Events:      { id, tick, type, worldPos, magnitude }  emitted once per transition
Snapshot:    { tick, mode, actor, objective, seed }  read-only to presentation
Ownership:   owner -> files -> exported API -> dependency -> acceptance check
Budget:      total frame time / download before play / peak memory, measured where:
Reproduce:   run command, seed, input trace, checkpoint, expected result:
```

Agree on actor scale and a visual target first. One owner integrates the loop, shared types and dependencies. Split by independent file groups. Art can use a captured snapshot, sound can consume a recorded event and level design can run the simulation. Make loaders return cancellable or disposable resources so a retry cannot duplicate a scene.

Merge one playable change at a time. Run CPU-only tests in parallel and serialize rendering benchmarks on the same GPU. Each owner returns changed files, proof, known weaknesses and any incompatible assumption. Repeat the end-to-end run from a clean build after integration.
