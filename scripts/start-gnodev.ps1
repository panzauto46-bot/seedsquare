param(
  [string]$GnoRoot = "D:\tmp\gno-src"
)

$ErrorActionPreference = "Stop"
$env:PATH = "D:\tmp\go\bin;$env:USERPROFILE\go\bin;" + $env:PATH
$env:GNOROOT = $GnoRoot

$contractsDir = Resolve-Path "$PSScriptRoot\..\contracts"
Write-Host "Starting local gnodev for $contractsDir on http://127.0.0.1:8888 ..." -ForegroundColor Cyan

& "$env:USERPROFILE\go\bin\gnodev.exe" local `
  -paths "$contractsDir\p\qfmath,$contractsDir\p\svgchart,$contractsDir\r\seedsquare,$contractsDir\r\seedbadge"
