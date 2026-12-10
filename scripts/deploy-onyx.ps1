param(
  [Parameter(Mandatory=$true)][string]$Namespace,
  [Parameter(Mandatory=$true)][string]$KeyName,
  [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land:443",
  [string]$ChainId = "onyx-1",
  [string]$GasFee = "500000ugnot",
  [string]$GasWanted = "40000000",
  [string]$MaxDeposit = "10000000ugnot",
  [switch]$InsecureEmptyPassword
)

$ErrorActionPreference = "Stop"
$env:PATH = "D:\tmp\go\bin;$env:USERPROFILE\go\bin;" + $env:PATH
$gnokey = "$env:USERPROFILE\go\bin\gnokey.exe"
$contractsRoot = Resolve-Path "$PSScriptRoot\..\contracts"

function Invoke-Gnokey($GnokeyPath, [string[]]$CmdArgs, [bool]$EmptyPass) {
  if (-not $EmptyPass) {
    & $GnokeyPath @CmdArgs
    if ($LASTEXITCODE -ne 0) { throw "gnokey failed with exit code $LASTEXITCODE" }
    return
  }
  $escaped = ($CmdArgs | ForEach-Object { '"' + $_.Replace('"', '\"') + '"' }) -join ' '
  $psi = New-Object System.Diagnostics.ProcessStartInfo
  $psi.FileName = $GnokeyPath
  $psi.Arguments = $escaped
  $psi.UseShellExecute = $false
  $psi.RedirectStandardInput = $true
  $psi.RedirectStandardOutput = $true
  $psi.RedirectStandardError = $true
  $proc = [System.Diagnostics.Process]::Start($psi)
  $proc.StandardInput.BaseStream.Write([byte[]]@(10), 0, 1)
  $proc.StandardInput.BaseStream.Flush()
  $proc.StandardInput.Close()
  $stdoutTask = $proc.StandardOutput.ReadToEndAsync()
  $stderrTask = $proc.StandardError.ReadToEndAsync()
  $proc.WaitForExit()
  $stdout = $stdoutTask.Result
  $stderr = $stderrTask.Result
  if ($stdout) { Write-Host $stdout }
  if ($stderr) { Write-Host $stderr }
  if ($proc.ExitCode -ne 0) { throw "gnokey failed with exit code $($proc.ExitCode)" }
}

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
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  $null = & $gnokey query -remote $RpcUrl -data $s.Pkg "vm/qfile" 2>$null
  $existsCode = $LASTEXITCODE
  $ErrorActionPreference = $prevPref
  if ($existsCode -eq 0) {
    Write-Host "Skipping $($s.Pkg) (already deployed on $ChainId)." -ForegroundColor Yellow
    continue
  }
  Write-Host "Deploying $($s.Pkg) to $ChainId ..." -ForegroundColor Cyan
  $cmdArgs = @(
    "maketx", "addpkg",
    "-pkgpath", $s.Pkg,
    "-pkgdir", $pkgDir,
    "-gas-fee", $GasFee,
    "-gas-wanted", $GasWanted,
    "-max-deposit", $MaxDeposit,
    "-chainid", $ChainId,
    "-remote", $RpcUrl,
    "-broadcast"
  )
  if ($InsecureEmptyPassword) { $cmdArgs += "-insecure-password-stdin" }
  $cmdArgs += $KeyName
  Invoke-Gnokey $gnokey $cmdArgs ([bool]$InsecureEmptyPassword)
}

Write-Host "All 4 SeedSquare modules deployed under namespace '$Namespace' on $ChainId." -ForegroundColor Green
