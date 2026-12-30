# Beacon Drift · standalone arcade example

A three-lane, 22.2-second run drawn with Unreal's [HUD canvas](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/AHUD). Collect at least nine of fourteen diamonds and survive with one or more hull points. The X in each row costs one point. An empty lane is safe. The controller owns the single-player rules. Projection is cosmetic. The sample uses no external content, audio or editor plugins.

## Add to an existing UE5 C++ project

1. Close the editor. Copy [Plugins/BeaconDrift](../assets/starter/Plugins/BeaconDrift/) into the project's `Plugins/` directory. Check the path ends in `Plugins/BeaconDrift/BeaconDrift.uplugin`. Keep the license. The separate `Tests/` folder belongs outside the plugin.
2. Enable the plugin in the project's `.uproject` plugin array. Merge the entry below with existing entries. If the descriptor already contains BeaconDrift, update that entry only. Alternatively use **Edit → Plugins** and restart when prompted.
3. Regenerate project files if the IDE needs them. Build the project's Development Editor target with its regular toolchain. Then open the project. See [build commands](build.md).
4. Create and save an **Empty Level** as `/Game/Maps/BeaconCourse`. Place one Player Start. In **World Settings → GameMode Override** choose `BeaconDriftGameMode` (displayed as Beacon Drift Game Mode). Save the map. Keep the project's other maps and global GameMode unchanged.
5. Start PIE in **Play** mode with one standalone player. Give the game viewport focus. The title, a glowing sunset and three rails should appear. The sample draws the entire game on the HUD, so a blank map outside Play is expected.

```json
{ "Name": "BeaconDrift", "Enabled": true }
```

| Input | Keyboard | Gamepad |
|---|---|---|
| Launch, resume or retry from results | Space | Bottom face button |
| Move one lane per press | A/D or left/right | D-pad left/right |
| Freeze or resume the run | P | Menu / right special button |
| Start over immediately | R | Call Restart Run from a custom action |

The pause is local to the run. It leaves the input controller ticking. When editing an existing game, keep the isolated sample map until the new mode is intentional. This is a source plugin for the host project, with no embedded project or cooked binaries.

## Change the game

- [Rules](../assets/starter/Plugins/BeaconDrift/Source/BeaconDrift/Public/BeaconDriftRules.h) own the course, threshold, hull, lane and 60 Hz clock. Each row gives the crossing tick, diamond lane and mine lane. Lanes are 0, 1 and 2. Preserve increasing crossing times and leave enough space for two direction presses. Keep at least six ticks between crossings for the one-event-per-frame adapter.
- [Controller and mode](../assets/starter/Plugins/BeaconDrift/Source/BeaconDrift/Private/BeaconDriftGameMode.cpp) route keyboard and gamepad commands. [HUD](../assets/starter/Plugins/BeaconDrift/Source/BeaconDrift/Private/BeaconDriftHUD.cpp) draws the same course. Change art without changing collisions. For a 3D variant, replace the full-field HUD with world meshes, instance the gates, compute distance from ticks remaining and retain one source for scoring.
- To use Enhanced Input, derive a Blueprint from `BeaconDriftController` and disable **Use Built In Keys** on that child. This hides the built-in key prompts, so display the new bindings in your UI. Map actions in a local input context. Wire Started for left/right to **Change Drift Lane** with −1/+1, and separate actions to **Start Or Resume Run**, **Toggle Run Pause** and **Restart Run**. In a child GameMode, set Player Controller Class to that Blueprint. Select the child mode on the sample map. Add a visual or sound reaction on **Event On Gate Passed** using its collected, damaged and remaining hull values.
- After changing the course or thresholds, update the deliberate loss and target-boundary fixtures. A pilot using future row data proves reachability. Check cue visibility and human reaction time separately.

## Test without the editor

From the [starter folder](../assets/starter/) run the [portable tests](../assets/starter/Tests/BeaconDriftTests.cpp) with CMake and a C++17 compiler. Choose an output folder outside the plugin.

```sh
cmake -S Tests -B ../beacon-build
cmake --build ../beacon-build --config Debug
ctest --test-dir ../beacon-build -C Debug --output-on-failure
```

The tests cover edge inputs, pause, bounded catch-up, replay, threshold wins and losses, and matching outcomes across 30, 47, 60, 90 and 144 Hz. They do not compile the Unreal adapter.

## Test in Unreal

Run the [three Unreal Automation checks](../assets/starter/Plugins/BeaconDrift/Source/BeaconDrift/Private/BeaconDriftAutomation.cpp) under `BeaconDrift`, then play the level. With no steering, expect a hull loss at 11 seconds. Retry, steer to the next diamond and pause before a crossing. Check the row stays still, then resume and confirm one score change. Complete a successful run, test a second start and reload the map. For diagnosis verify the module is enabled, the map uses the expected override, the HUD is shown and the controller has local focus.

[Plugin structure](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine) · [Map-specific mode selection](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-mode-and-game-state-in-unreal-engine)
