// Run the actual game rules in a temporary, dependency-free .NET console project.
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

if (process.argv.length > 3) throw Error('Usage: node scripts/check.mjs [UNITY_PROJECT_ROOT]')
const source = process.argv[2]
  ? resolve(process.argv[2], 'Assets', 'Tideglass')
  : fileURLToPath(new URL('../assets/starter/Assets/Tideglass/', import.meta.url))
console.log('Checking Tideglass in ' + source)
const dir = mkdtempSync(join(tmpdir(), 'tideglass-'))
try {
  const options = {
    cwd: dir,
    env: { ...process.env, DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' },
  }
  const version = spawnSync('dotnet', ['--version'], { ...options, encoding: 'utf8' })
  const major = Number(version.stdout?.trim().split('.')[0])
  if (version.status !== 0 || !(major >= 9)) throw Error('Use .NET SDK 9 or newer for this portable check.')
  cpSync(join(source, 'Crossing.cs'), join(dir, 'Crossing.cs'))
  cpSync(join(source, 'Editor', 'CrossingChecks.cs'), join(dir, 'CrossingChecks.cs'))
  cpSync(join(source, 'TideglassBoard.cs'), join(dir, 'Board.txt'))
  cpSync(join(source, 'Editor', 'DemoTools.cs'), join(dir, 'Editor.txt'))
  writeFileSync(join(dir, 'NuGet.Config'), '<configuration><packageSources><clear /></packageSources></configuration>')
  writeFileSync(join(dir, 'Tideglass.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
    <PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net${major}.0</TargetFramework>
    <LangVersion>9.0</LangVersion><TreatWarningsAsErrors>true</TreatWarningsAsErrors></PropertyGroup>
    <ItemGroup>
      <Reference Include="Microsoft.CodeAnalysis" HintPath="$(MSBuildSDKsPath)/../Roslyn/bincore/Microsoft.CodeAnalysis.dll" />
      <Reference Include="Microsoft.CodeAnalysis.CSharp" HintPath="$(MSBuildSDKsPath)/../Roslyn/bincore/Microsoft.CodeAnalysis.CSharp.dll" />
    </ItemGroup>
  </Project>`)
  writeFileSync(join(dir, 'Program.cs'), `
using System;
using System.IO;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
Tideglass.CrossingChecks.Run();
foreach (string symbol in new [] { "ENABLE_INPUT_SYSTEM", "ENABLE_LEGACY_INPUT_MANAGER" })
foreach (string file in new [] { "Board.txt", "Editor.txt" })
{
    var options = new CSharpParseOptions(LanguageVersion.CSharp9, preprocessorSymbols: new [] { symbol });
    var tree = CSharpSyntaxTree.ParseText(File.ReadAllText(file), options, path: file);
    foreach (var diagnostic in tree.GetDiagnostics())
        if (diagnostic.Severity == DiagnosticSeverity.Error) throw new Exception(diagnostic.ToString());
}
Console.WriteLine("Tideglass rules and C# syntax passed. Unity API, Editor and Player checks are separate.");
`)
  const result = spawnSync('dotnet', ['run', '--configuration', 'Release'], { ...options, stdio: 'inherit' })
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  rmSync(dir, { recursive: true, force: true })
}
