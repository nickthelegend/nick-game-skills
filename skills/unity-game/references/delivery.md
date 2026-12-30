# Validation, profiling and builds

## Tideglass checks

From the skill folder run `node scripts/check.mjs` for portable rules and syntax in the bundled Tideglass source. Pass the root of a trusted project with `node scripts/check.mjs "/path/to/game"` to check its edited `Assets/Tideglass` files instead. This compiles and runs the C# rules and their tests. Use a licensed Editor matching the game project for real engine checks.

From a shell with the project's Editor closed, substitute absolute paths below. Choose **Create** only for a fresh copy with no generated folder. For repeated validation use the second command. Use a graphics-capable environment because material validation checks shader support.

```sh
"<Unity executable>" -batchmode -projectPath "<project>" -executeMethod Tideglass.DemoTools.Create -logFile "<logs>/create.log" -quit
"<Unity executable>" -batchmode -projectPath "<project>" -executeMethod Tideglass.DemoTools.Validate -logFile "<logs>/validate.log" -quit
```

Create the log directory first. Check each exit code and the corresponding success line. The [Editor command-line reference](https://docs.unity3d.com/6000.0/Documentation/Manual/EditorCommandLineArguments.html) covers static methods and failure signaling. In PowerShell use the call operator `&` before a quoted executable path and ensure the process has finished before running the next command.

Exercise the actual game. Press R, then use arrows for U/R/D/L and Space for W in the route below. R in the route means **right arrow**. Check for the second light, the tower flame, undo after success and another full run.

```text
R W R U R R D U U U U D W L L U L L R W R D R R U
```

The first visit to the tower with one light must leave play active. The second restores it in 25 moves. Also try Right twice from reset to fail and 28 waits at the dock to time out. Confirm blocked moves cost nothing, portrait controls stay visible and restart resets both lights.

## Test an existing project

Keep its test assemblies and framework version. Add Edit Mode tests for rules and asset links, Play Mode tests for event ordering, camera, collisions, scene reload and save restore. Use the project's [Unity Test Framework CLI](https://docs.unity3d.com/Packages/com.unity.test-framework@1.4/manual/reference-command-line.html) when installed.

```sh
"<Unity executable>" -batchmode -projectPath "<project>" -runTests -testPlatform EditMode -testResults "<logs>/edit.xml" -logFile "<logs>/edit.log"
"<Unity executable>" -batchmode -projectPath "<project>" -runTests -testPlatform PlayMode -testResults "<logs>/play.xml" -logFile "<logs>/play.log"
```

Inspect XML for actual test counts, skipped tests and failures. These commands run the project's registered suites. Tideglass uses its own `Validate` command and does not register NUnit tests.

## Profile one device and scene

Capture a repeatable worst-case encounter on a Development Build with the [Profiler](https://docs.unity3d.com/6000.0/Documentation/Manual/profiler-profiling-applications.html). Record device, resolution, quality, frame cap, warm-up and sample length. Separate CPU main thread, render thread, GPU and GC spikes. Use [Frame Debugger](https://docs.unity3d.com/6000.0/Documentation/Manual/FrameDebugger.html) for unintended passes, shader variants or duplicate draws. Compare allocations and memory after five restarts. Make one change and replay. Retest the shipping configuration without profiler overhead.

## Export and verify

Use **File > Build Profiles** in Unity 6. Select a supported target, install the matching platform module if needed, and review that profile's [scene list](https://docs.unity3d.com/6000.0/Documentation/Manual/build-profile-scene-list.html). Put the boot scene first. Preserve the production profile. For a scripted build inspect [BuildPipeline.BuildPlayer](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/BuildPipeline.BuildPlayer.html) results and fail the job on a non-successful build report.

- **Desktop** — Build into a new output directory. Copy the complete player folder to a clean location and launch it without the Editor. Check save location and controller reconnect.
- **[Android](https://docs.unity3d.com/6000.0/Documentation/Manual/android-BuildProcess.html)** — Match SDK, NDK, JDK and architecture to the Editor and project. Check manifest changes, package ID, signing configuration and APK versus app bundle. Test touch, back, pause and recovery after interruption on hardware.
- **[iOS](https://docs.unity3d.com/6000.0/Documentation/Manual/iphone-BuildProcess.html)** — Unity's generated Xcode project is an intermediate artifact. Complete the signed device build with Xcode on macOS or the project's supported build service.
- **[Web](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-building.html)** — Serve the complete output over HTTP. Match [compression headers and MIME types](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-server-configuration-code-samples.html). Check cold load and peak memory in the actual browser.

Keep signing material and credentials out of generated artifacts. Stop at the requested distribution stage. Report the tested revision, target, configuration, output path and missing hardware coverage.
