# Input, movement and presentation

## Map the first decision

For a new action game, bind gameplay and menu actions separately. Keep one input owner for each local player. Respect the project's package version, device pairing and rebinding scheme. Tideglass uses direct button sampling for a small self-contained example. It chooses the Input System path first when both backends are enabled to prevent double moves. [Input backend defines](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.14/manual/Installation.html)

- Cache held movement and accumulate button edges until simulation consumes them once. Record commands at ticks or turns for deterministic rule tests. When pausing or losing focus clear held state, queued jumps and look deltas. Re-enable only the appropriate action map on resume.
- For touch, interpret input in the same coordinate space as the controls. Tideglass converts bottom-left screen coordinates to top-left GUI coordinates once. Derive both hit rectangles and drawing rectangles from [Screen.safeArea](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Screen-safeArea.html). Test an edge swipe, a second finger and rotation during play. Respect OS gestures.
- Keep a readable visual equivalent for sounds, pair danger colors with shape and support keyboard or controller focus in menus. For production HUDs build on the existing UI Toolkit or uGUI setup and test navigation after scene changes.

## Select the motor by behavior

| Motion | Recommended implementation | Regression to save |
|---|---|---|
| Continuous 2D platforming | Pair Rigidbody2D with Collider2D and 2D queries. Probe feet with a short shape cast, check support normals, and test one-way platforms. Queue a jump for a short measured window. | Late ledge jump, landing on an incline, fast thin obstacle. |
| Grounded third-person or first-person 3D | With [CharacterController.Move](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/CharacterController.Move.html), integrate gravity yourself and submit displacement. Check step height, slope limit and skin width against actual geometry. | Stairs, ceiling strike, diagonal speed, moving elevator and scene respawn. |
| Physics-driven vehicle or object | Drive forces or impulses on the physics tick. Sample the surface normal at each contact. Use appropriate collision detection for thin barriers. Avoid overriding resolved velocity every frame. | Full-speed turn, curb strike, landing and sleeping/waking. |
| Puzzle or tactical game | Apply one legal action to plain state, then animate from previous to current. Store the information needed to undo side effects. | Rejected move spends no turn, terminal state can undo, replay reproduces a win. |

Do not mix 2D and 3D physics layers or callbacks. In Unity 6 inspect [Rigidbody.linearVelocity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Rigidbody-linearVelocity.html) or [Rigidbody2D.linearVelocity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Rigidbody2D-linearVelocity.html) for debugging. In older projects consult that editor's API. One component owns position per mode. Interpolate rendered poses when physics and display cadence differ. [Execution order](https://docs.unity3d.com/6000.0/Documentation/Manual/execution-order.html)

## Camera, animation and cues

- Follow the resolved target pose. For a chase camera, cast between the pivot and the desired lens, shorten the boom before impact and ease back after clearing. Snap after teleport. With Cinemachine, keep one active output owner and match the update method to the target. Check the installed package generation before adapting [Cinemachine 3](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineBrain.html) examples.
- Drive [Animator](https://docs.unity3d.com/6000.0/Documentation/Manual/class-Animator.html) blend parameters from measured movement, ground contact and intent. Decide whether animation root motion or the motor supplies translation. When root motion drives gameplay, pass its delta through collision resolution. Test interruption during wind-up, recovery and hit reactions.
- Key sound, particles, controller feedback and readable HUD changes to the same confirmed event. Recycle repeated particles and voices. Keep menus functional on an unscaled clock when the world is paused. Compare the same encounter at two display rates and check for doubled motion or missing inputs.
