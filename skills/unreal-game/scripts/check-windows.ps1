# Read-only local report. No installs, project execution, drive scans or account access.
[CmdletBinding()]
param(
    [string] $EngineRoot = $env:UE_ROOT,
    [string] $WindowsKitRoot,
    [string] $MsvcRoot,
    [switch] $Json
)
$ErrorActionPreference = 'Stop'

function Find-ToolVersions([string] $Base, [string] $Pattern, [string[]] $Required) {
    if (-not $Base -or -not (Test-Path -LiteralPath $Base -PathType Container)) { return }
    foreach ($entry in Get-ChildItem -LiteralPath $Base -Directory -ErrorAction SilentlyContinue) {
        if ($entry.Name -notmatch $Pattern) { continue }
        $missing = @($Required | Where-Object {
            -not (Test-Path -LiteralPath (Join-Path $entry.FullName $_) -PathType Leaf)
        })
        [pscustomobject]@{ Path = $entry.FullName; Missing = $missing }
    }
}

if ($env:OS -ne 'Windows_NT') { throw 'Run this report in Windows PowerShell or PowerShell on Windows.' }
$drives = @(Get-PSDrive -PSProvider FileSystem | Where-Object {
    $_.Name -match '^[a-z]$' -and $null -ne $_.Free
} | ForEach-Object {
    [pscustomobject]@{ Drive = $_.Name; FreeGiB = [math]::Round($_.Free / 1GB, 2) }
})
if (-not $WindowsKitRoot) {
    $WindowsKitRoot = (Get-ItemProperty -LiteralPath 'HKLM:\SOFTWARE\Microsoft\Windows Kits\Installed Roots' -ErrorAction SilentlyContinue).KitsRoot10
}
$kits = @()
if ($WindowsKitRoot -and (Test-Path -LiteralPath $WindowsKitRoot -PathType Container)) {
    $kits = @(Find-ToolVersions (Join-Path $WindowsKitRoot 'Include') '^10\.\d+\.\d+\.\d+$' @('um\Windows.h', 'ucrt\stdio.h', 'shared\sdkddkver.h'))
    foreach ($kit in $kits) {
        $version = Split-Path -Path $kit.Path -Leaf
        foreach ($lib in 'um\x64\kernel32.lib', 'ucrt\x64\ucrt.lib') {
            if (-not (Test-Path -LiteralPath (Join-Path $WindowsKitRoot "Lib\$version\$lib") -PathType Leaf)) {
                $kit.Missing += $lib
            }
        }
    }
}
$roots = @($MsvcRoot)
if (-not $MsvcRoot) {
    $roots = @(foreach ($base in $env:ProgramFiles, ${env:ProgramFiles(x86)}) {
        if ($base) {
            Get-ChildItem -Path "$base\Microsoft Visual Studio\*\*\VC\Tools\MSVC" -Directory -ErrorAction SilentlyContinue |
                ForEach-Object { $_.FullName }
        }
    })
}
$tools = @(foreach ($path in $roots) {
    Find-ToolVersions $path '^\d+\.\d+\.\d+' @('bin\Hostx64\x64\cl.exe', 'bin\Hostx64\x64\link.exe', 'include\vector')
})
$engine = @()
if ($EngineRoot) {
    if ($EngineRoot -notmatch '^[a-z]:[\\/]') { throw 'Use an absolute local drive path for EngineRoot.' }
    $engine = @(foreach ($file in 'Binaries\Win64\UnrealEditor.exe', 'Binaries\Win64\UnrealEditor-Cmd.exe', 'Build\BatchFiles\Build.bat', 'Build\BatchFiles\RunUAT.bat') {
        $target = Join-Path $EngineRoot "Engine\$file"
        [pscustomobject]@{ File = $file; Found = Test-Path -LiteralPath $target -PathType Leaf }
    })
}
$notes = @(
    if (-not $EngineRoot) { 'Supply -EngineRoot to check editor and build files.' }
    if ($engine | Where-Object { -not $_.Found }) { 'Some engine files are absent. Check the selected root and launcher installation status.' }
    if (-not ($kits | Where-Object { $_.Missing.Count -eq 0 })) { 'No complete Windows x64 SDK sample found. Verify its registration and files for C++ builds.' }
    if (-not ($tools | Where-Object { $_.Missing.Count -eq 0 })) { 'No complete MSVC x64 sample found. Check custom install paths and the C++ workload.' }
    'Check versions against the target engine. File presence alone cannot verify compilation or gameplay.'
)
$report = [pscustomobject]@{
    Drives = $drives
    EngineRoot = $EngineRoot
    EngineFiles = $engine
    WindowsKitRoot = $WindowsKitRoot
    Kits = $kits
    Msvc = $tools
    Notes = $notes
}
if ($Json) { $report | ConvertTo-Json -Depth 6 } else {
    $drives | Format-Table -AutoSize
    if ($EngineRoot) { "Engine at $EngineRoot"; $engine | Format-Table -AutoSize }
    "Windows Kits root $WindowsKitRoot"
    @($kits + $tools) | Format-Table Path, Missing -Wrap
    $notes
}
