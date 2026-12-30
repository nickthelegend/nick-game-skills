# Scenes, input and motion

## Give each state a home

| State | Good home | Failure to test |
|---|---|---|
| Immutable actor stats or level parameters | Exported custom Resource, shared across instances | Damage one enemy. No other enemy should lose health. |
| Health, cooldowns, board contents | Per-instance node or RefCounted model | Reload a level and inspect the first playable tick. |
| Spawn order, scores and terminal transitions | Owning scene listening to child signals | Two pickups in one frame must produce exactly two events. |
| Settings and saves | Explicit cross-scene service, versioned data under `user://` | Relaunch without the editor and open a save from the previous build. |

Godot [shares loaded Resources](https://docs.godotengine.org/en/stable/tutorials/scripting/resources.html). For mutable per-instance data create fresh state, use local-to-scene resources or duplicate the intended subresources explicitly. Inspect nested arrays and dictionaries for sharing. [Data paths](https://docs.godotengine.org/en/stable/tutorials/io/data_paths.html)

Keep scene references close to the owner with typed exports and scene-unique node names. A parent can instantiate a `PackedScene`, pass setup data, subscribe to the child's signals, then add it to the tree. Set dependencies needed in `_ready` *before* `add_child`. Avoid reaching through a parent chain from a reusable actor. Exercise the scene by itself and in its host.

## Input goes through the UI once

Define actions under Project Settings → Input Map. Use `_unhandled_input` for gameplay presses after Controls get a chance to consume events. Keep purely decorative Controls on `MOUSE_FILTER_IGNORE`. Decide whether touch produces a mouse event or a dedicated touch action. Handling both can toggle a control twice. For held actions, sample inside the fixed update and explicitly stop when a menu or focus change should suppress movement. [Event flow](https://docs.godotengine.org/en/stable/tutorials/inputs/inputevent.html)

Use one authority for pause. With `get_tree().paused`, set the resume menu's Process Mode to When Paused or Always. For a solitary model like Orbit Orchard, a paused phase can gate simulation directly. Verify pause while moving, background and return, focus restoration, and a retry during an effect.

## Grounded character example

Attach this to a `CharacterBody3D` with a capsule collider, a floor on a matching layer, and actions `left`, `right`, `forward`, `back`, `jump`. Local forward is -Z. Rotate the body for yaw. Put camera pitch on a separate child.

```gdscript
extends CharacterBody3D

func _physics_process(dt: float) -> void:
    var axes := Input.get_vector("left", "right", "forward", "back")
    var wish := global_basis.orthonormalized() * Vector3(axes.x, 0, axes.y)
    var flat := Vector2(velocity.x, velocity.z).move_toward(
        Vector2(wish.x, wish.z) * 6.0, 30.0 * dt)
    velocity.x = flat.x
    velocity.z = flat.y
    if not is_on_floor():
        velocity.y -= 18.0 * dt
    elif Input.is_action_just_pressed("jump"):
        velocity.y = 7.0
    move_and_slide()
```

Godot 4's [move_and_slide](https://docs.godotengine.org/en/stable/tutorials/physics/using_character_body_2d.html) consumes velocity and updates it after contact. Apply `dt` to acceleration, never to velocity passed as units per second. For a 2D side view, gravity usually increases Y and jumping makes Y velocity negative. Tune floor snapping, slope angle and grace windows against a known slope, ledge and moving platform. Draw the collision shapes and confirm the visible feet meet their support.
