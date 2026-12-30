# Gameplay implementation

## Give each decision an owner

| Concern | Good home | Check |
|---|---|---|
| Spawn policy, win rules, authoritative match flow | GameMode on the server | Client presentation reads replicated state. |
| Shared timer and team score | GameState | A joining player receives the current value. |
| Player identity and persistent match score | PlayerState | Death and re-possession keep the score. |
| Local input, focus and menu | PlayerController and local player | One command per press after a second possession. |
| Movement, collision and ability state | Pawn, Character or a reusable Actor Component | The old pawn stops listening after replacement. |
| Authored tuning and presentation | Data Assets, Blueprint child defaults and widgets | Artists can change a value without editing movement code. |

For connected play, test a listen server and a separate client, then reconnect. Validate actions on the server, replicate outcomes, and reserve local prediction for the intended movement model. The bundled arcade example is deliberately local. [Gameplay Framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine) · [GameMode and GameState](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-mode-and-game-state-in-unreal-engine)

## Build one action end to end

**Example · a gate that needs three cells**

1. Give the gate a trigger and a visible locked state. On the controlled character track nearby interactables. Pick a candidate using distance and forward direction. Recheck range and line of sight when the player acts.
2. In Enhanced Input, map `IA_Interact` to a digital key and a face button. Add its mapping context to the owning local player's subsystem once. Remove only that context when the mode ends. Use Started for an ordinary one-press action, or the configured trigger's successful phase for holds. Keep UI and vehicle contexts separate.
3. In a Blueprint graph, route the action to an interface call on the candidate. Branch on `IsOpen` first, then `Cells >= 3`. On success consume three cells and set the open flag once before starting the animation. Broadcast the result to the HUD. On failure show the missing count beside the gate.
4. For a C++ base, expose editable defaults with `EditDefaultsOnly`, runtime reads with `BlueprintReadOnly` or pure accessors, and a callable interaction function. Use a cosmetic event for the door pose and sound. Include required module dependencies in the correct `.Build.cs` scope. Rebuild reflected class changes with the editor closed when needed.
5. Test two cells, exactly three, a repeated press, stepping out of range during a hold, and reloading the level. Verify the collision response actually changes when the open animation clears the path.

[Enhanced Input](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine) · [Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine)

## Movement, camera and animation

- For a walking character let CharacterMovement resolve the capsule. Feed movement relative to controller yaw. For a custom pawn implement movement explicitly. Verify distance traveled over one second at different frame rates before adding any camera lag.
- Derive facing and motion from the resolved velocity. In the Animation Blueprint, handle idle, locomotion, falling and landing transitions. Check a stop, reversal and repeated landing for sliding. For a root-motion action decide which system supplies displacement and avoid applying it twice. Use animation notifies for a footstep, with a grounding check.
- Mount a follow camera on a spring arm. Tune the shoulder offset while aiming and inspect collision probe size and channel near walls. Check a thin pillar, a low ceiling and a reversal. Reset lag on teleport or respawn. Preserve immediate look input when smoothing translation.
- For Chaos interactions, set object type and responses on both bodies. Use overlap for a pickup, blocking collision for a barrier, query traces for aiming. Check Generate Overlap Events where needed. For a fast body test a sweep or continuous collision detection against the thinnest obstacle. Deduplicate contacts when one hit produces several callbacks.
- For ragdoll handoff, capture the pose and velocity at impact. Transfer transform ownership to the physics bodies, keep the capsule from fighting them and resume animation only after a validated recovery pose. Check the first and last contact frames, sloped ground and restart mid-fall.

[Spring arms](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-spring-arm-components-in-unreal-engine) · [Animation Blueprints](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprints-in-unreal-engine) · [Physics](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) · [Collision](https://dev.epicgames.com/documentation/en-us/unreal-engine/collision-in-unreal-engine)
