param(
  [Parameter(Mandatory=$true)][string]$Namespace,
  [Parameter(Mandatory=$true)][string]$KeyName,
  [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land",
  [string]$ChainId = "onyx-1",
  [string]$GasFee = "1000000ugnot",
  [string]$GasWanted = "20000000"
)

$ErrorActionPreference = "Stop"
$env:PATH = "D:\tmp\go\bin;$env:USERPROFILE\go\bin;" + $env:PATH
$gnokey = "$env:USERPROFILE\go\bin\gnokey.exe"
$contractsRoot = Resolve-Path "$PSScriptRoot\..\contracts"

# Stage a temporary namespace-rewritten copy so local sources keep canonical gno.land/p/seedsquare paths
$stageDir = Join-Path $env:TEMP "seedsquare-deploy-$Namespace"
if (Test-Path $stageDir) { Remove-Item -Recurse -Force $stageDir }
New-Item -ItemType Directory -Force -Path $stageDir | Out-Null

foreach ($rel in @("p\qfmath", "p\svgchart", "r\seedsquare", "r\seedbadge")) {
  $src = Join-Path $contractsRoot $rel
  $dst = Join-Path $stageDir $rel
  New-Item -ItemType Directory -Force -Path $dst | Out-Null
  Get-ChildItem $src -File | Where-Object { $_.Name -notlike "*_test.gno" } | ForEach-Object {
    $content = Get-Content $_.FullName -Raw
    $content = $content.Replace("gno.land/p/seedsquare/", "gno.land/p/$Namespace/")
    $content = $content.Replace("gno.land/r/seedsquare/", "gno.land/r/$Namespace/")
    Set-Content -Path (Join-Path $dst $_.Name) -Value $content -NoNewline
  }
}

$steps = @(
  @{ Path = "p\qfmath";     Pkg = "gno.land/p/$Namespace/qfmath" },
  @{ Path = "p\svgchart";   Pkg = "gno.land/p/$Namespace/svgchart" },
  @{ Path = "r\seedsquare"; Pkg = "gno.land/r/$Namespace/seedsquare" },
  @{ Path = "r\seedbadge";  Pkg = "gno.land/r/$Namespace/seedbadge" }
)

foreach ($s in $steps) {
  $pkgDir = Join-Path $stageDir $s.Path
  Write-Host "Deploying $($s.Pkg) to $ChainId ..." -ForegroundColor Cyan
  & $gnokey maketx addpkg `
    -pkgpath $s.Pkg `
    -pkgdir $pkgDir `
    -gas-fee $GasFee `
    -gas-wanted $GasWanted `
    -chainid $ChainId `
    -remote $RpcUrl `
    -broadcast `
    $KeyName
  if ($LASTEXITCODE -ne 0) { throw "Deployment failed for $($s.Pkg)" }
}

Write-Host "All 4 SeedSquare modules deployed under namespace '$Namespace' on $ChainId." -ForegroundColor Green
