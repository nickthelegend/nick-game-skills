# Testing and export

Use a matching **editor** binary. On Windows the `_console.exe` variant makes test output easy to collect. Keep the exact version in the report. For projects with imported assets, let a clean checkout finish its first import before running game tests.

```sh
godot --version
godot --headless --path . --import
godot --headless --path . --script res://tests/check.gd
godot --path .
```

`check.gd` is the bundled starter's test path. Adapt it in other projects. Inspect the log for script and resource errors as well as the exit status and positive completion message. Set a timeout for automated runs. [Command-line options](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html)

- **Rule replay.** Exercise a valid sequence, a precise boundary case, an idle or losing sequence and a retry. Keep the seed and input ticks so a failure is reproducible. A fixed clock alone cannot guarantee identical engine physics across different hardware.
- **Native scene.** Instantiate the project's main scene. Push ordinary key and pointer events through the viewport. Confirm HUD transitions, a button press that must not hit the world and a pause during play. For a real physics body, wait for engine physics frames instead of calling its methods by hand.
- **Rendered run.** Play normally with the real renderer. Review the title, the most demanding choice and the result at target dimensions. A headless pass has no rendered frame or audible mix. Check sound and actual devices separately.

## Package a build when requested

The starter includes source and tests. Configure an export preset for the intended platform in Project → Export and install matching export templates. Create a separate output directory first. Use the exact preset name. This example assumes an existing `Windows Desktop` preset and sibling `build` directory.

```sh
godot --headless --path . --export-release "Windows Desktop" ../build/Orchard.exe
```

[Export instructions](https://docs.godotengine.org/en/stable/tutorials/export/exporting_projects.html) resolve relative output paths from the project root. Include any external PCK and runtime libraries. Test the packaged build away from source files. Recheck case-sensitive asset paths, dynamic loads, saved settings and cold launch. Preserve [engine and asset notices](https://docs.godotengine.org/en/stable/about/complying_with_licenses.html) in the actual distribution.

For [web exports](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) use the supported renderer and language, serve the entire output over HTTP(S) and check the first gesture, audio and mobile performance. Threaded builds need cross-origin isolation and a secure context. For mobile, verify platform templates, signing, orientation, safe areas, suspend and resume on hardware before claiming device readiness. Keep signing data out of the repository. Release builds and public uploads are separate actions.
