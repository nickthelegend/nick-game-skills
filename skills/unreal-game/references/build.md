# Build, test and ship

Prefer the project's build scripts and presets. The examples below use PowerShell with a desktop UE5 installation on Windows. In the current shell set `UE_ROOT` to the engine installation containing `Engine/` and `UPROJECT` to the full project descriptor path. Replace target names and map paths with the actual project values. For other hosts use that installation's platform scripts or the editor's Project Launcher.

## Compile the editor target

Check the compiler and platform SDK required by the pinned engine. Find the editor target in `Source/*.Target.cs` and close the editor before a full build. A compiler that works for portable rules may still lack the platform SDK required by Unreal.

```powershell
$engine = Join-Path $env:UE_ROOT 'Engine'
$project = (Resolve-Path -LiteralPath $env:UPROJECT).Path
$target = 'MyGameEditor'
& "$engine/Build/BatchFiles/Build.bat" $target Win64 Development "-Project=$project" -WaitMutex
if ($LASTEXITCODE -ne 0) { throw 'Editor build failed' }
```

Locate the first actionable error. A failed toolchain check calls for the version-matched SDK. A reflection error calls for checking generated-header order, specifiers and reflected types. For a missing symbol compare the dependency name, API export macro, declaration and definition. For an inactive plugin inspect its descriptor, project enablement and module type. Keep editor-only dependencies out of runtime modules.

[Windows toolchain](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine) · [Unreal plugins](https://dev.epicgames.com/documentation/en-us/unreal-engine/plugins-in-unreal-engine)

## Run Unreal Automation

Build with development automation tests enabled. In the editor use Session Frontend's Automation view and filter for the test prefix. For Beacon Drift expect `BeaconDrift.Rules.Finish`, `BeaconDrift.Rules.Restart` and `BeaconDrift.Framework.DefaultClasses`. Alternatively, from the same PowerShell session run the command-line editor with a fresh report directory.

```powershell
$report = Join-Path $env:TEMP ('ue-check-' + [guid]::NewGuid().ToString('N'))
& "$engine/Binaries/Win64/UnrealEditor-Cmd.exe" $project -Unattended -NullRHI -NoSound -NoSplash '-ExecCmds=Automation RunTest BeaconDrift;Quit' "-ReportExportPath=$report"
if ($LASTEXITCODE -ne 0) { throw 'Editor automation failed' }
Get-Content -Raw -LiteralPath (Join-Path $report 'index.json') -ErrorAction Stop
```

Confirm all expected tests appear and pass in the **new** report. An empty filter or a skipped test is incomplete evidence. NullRHI is suitable for these non-rendering tests. Exercise camera, controller focus, UI, animation, audio and actual frame time in PIE and in a separate game process with rendering enabled.

[Writing C++ tests](https://dev.epicgames.com/documentation/en-us/unreal-engine/write-cplusplus-tests-in-unreal-engine) · [Running and exporting tests](https://dev.epicgames.com/documentation/en-us/unreal-engine/run-automation-tests-in-unreal-engine)

## Package a local build

Choose Development for diagnostics. Use Shipping for a requested release candidate after testing, including an accessible way to exit the application. Confirm platform support, game default map, map cook list, enabled runtime plugins, soft-loaded assets and licenses. Use Project Launcher to generate the platform-specific UAT command. A typical single-map Development archive follows.

```powershell
$archive = Join-Path $env:TEMP ('ue-archive-' + [guid]::NewGuid().ToString('N'))
& "$engine/Build/BatchFiles/RunUAT.bat" BuildCookRun "-project=$project" -noP4 -platform=Win64 -clientconfig=Development -build -cook -map=/Game/Maps/BeaconCourse -stage -pak -package -archive "-archivedirectory=$archive"
if ($LASTEXITCODE -ne 0) { throw 'Packaging failed' }
```

Cooking a map does not select it for startup. For a test-only map pass `/Game/Maps/BeaconCourse` to the packaged executable. For ordinary launch verify the intended Game Default Map is cooked. In a multi-map game include all required maps and dynamic resources using its release profile. Launch outside the source tree and check first input, late loads, save and reload where applicable, one failure, completion and restart. Verify the archive on a clean target. Keep the package local unless distribution was requested.

[BuildCookRun and Project Launcher](https://dev.epicgames.com/documentation/en-us/unreal-engine/build-operations-cooking-packaging-deploying-and-running-projects-in-unreal-engine) · [Packaging](https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project)
