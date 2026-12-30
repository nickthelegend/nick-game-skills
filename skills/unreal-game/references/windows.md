# Set up Unreal Engine on Windows

## Choose the installation

For an existing project, check its `EngineAssociation` and team setup instructions first. Match the source build if the team uses a custom engine. For a fresh project, choose a stable release compatible with the target platform, plugins and toolchain. Use [Epic's installer and component guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/install-unreal-engine). Leave account sign-in, legal agreements and system elevation to the person at the keyboard.

1. Open the Unreal Engine section of the Epic Games Launcher. Choose the editor version, then its install options. Look for the version in Library or under Develop, depending on the launcher.
2. Check **required space** for the selected components. Download size is smaller. Compare with free space on the chosen drive, and allow additional space for temporary files, project assets, shader data and cooked builds. Check the system drive as well. Keep project folders outside the engine installation.
3. For desktop development include core components and templates. Select other platform modules for actual target builds. Engine source helps inspect engine code. Debug symbols can use significant additional space. Neither supplies the compiler or Windows SDK.
4. Wait for installation and verification to finish. Start the editor and open a new blank Blueprint project on a writable local drive. Run Play, stop, save a map, close and reopen it. A project browser alone confirms launch only. For a C++ project, build the unchanged Editor target before adding any plugins.

## Check a workstation

Run [the read-only PowerShell report](../scripts/check-windows.ps1) from this skill's directory. Use the installation folder that **contains** `Engine`. Omit `-EngineRoot` for a drive and toolchain report, unless `UE_ROOT` is already set.

```powershell
.\scripts\check-windows.ps1 -EngineRoot 'D:\Epic Games\UE_5.9'
.\scripts\check-windows.ps1 -EngineRoot 'D:\Epic Games\UE_5.9' -Json
```

The report checks a sample of required files in the configured Windows Kits directory and common Visual Studio locations. Supply `-WindowsKitRoot` pointing to the directory containing `Include` and `Lib` or `-MsvcRoot` pointing to the directory containing the numbered MSVC toolsets for custom layouts. Review paths before sharing output. It cannot certify tool versions, license state, workloads or engine integrity.

- **Missing engine files** — Check the root path and installation progress. For an incomplete launcher installation, use the launcher's Verify command when available.
- **Compiler found, SDK absent** — Check whether the configured drive exists. Match the [toolchain matrix](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine) to the installed engine version. Use Visual Studio Installer to install or repair the required C++ components and Windows SDK. Avoid copying SDK headers between versions. Compile and link an actual game target to verify.
- **Limited system drive** — Put new projects and derived data on a drive with enough room. Existing caches and source assets are separate. Never remove project content to clear derived data.

## Test a cache location

For a one-session check, launch the editor with a local derived data path outside the engine and project trees. Replace both example paths. Use an existing writable cache directory on a local drive. The child process inherits this change. Closing the PowerShell session discards the override.

```powershell
${env:UE-LocalDataCachePath} = 'D:\UnrealCache'
& 'D:\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe'
```

Check the startup log for `LogDerivedDataCache` and local Zen storage messages. Check that the intended path receives data. A running Zen server can retain its previous location. For ongoing use configure the global local cache location in Editor Preferences or the user environment, and verify after a restart. Preserve any team-supplied overrides. See [Epic's derived data documentation](https://dev.epicgames.com/documentation/unreal-engine/using-derived-data-cache-in-unreal-engine?lang=en-US).

Continue with the [C++ plugin example](starter.md) or [native build and packaged play checks](build.md).
