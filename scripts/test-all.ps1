param(
  [string]$GnoRoot = "D:\tmp\gno-src"
)

$ErrorActionPreference = "Stop"
$env:PATH = "D:\tmp\go\bin;$env:USERPROFILE\go\bin;" + $env:PATH
$env:GNOROOT = $GnoRoot

Write-Host "=== [1/4] Running Gno Smart Contract Tests ===" -ForegroundColor Cyan
Push-Location "$PSScriptRoot\..\contracts"
try {
  & "$env:USERPROFILE\go\bin\gno.exe" test -v ./p/qfmath ./p/svgchart ./r/seedsquare ./r/seedbadge
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Pop-Location
}

Write-Host "=== [2/4] Running Web Parity Tests (Vitest) ===" -ForegroundColor Cyan
Push-Location "$PSScriptRoot\..\web"
try {
  & npx.cmd vitest run
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  Write-Host "=== [3/4] Running TypeScript Typecheck ===" -ForegroundColor Cyan
  & npx.cmd tsc --noEmit
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

  Write-Host "=== [4/4] Building Production Web Bundle ===" -ForegroundColor Cyan
  & npm.cmd run build
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
} finally {
  Pop-Location
}

Write-Host "ALL TESTS AND BUILDS PASSED." -ForegroundColor Green
