param(
  [string]$Namespace = "g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh",
  [string]$OrganizerKey = "seedsquare_org",
  [string]$DonorKey = "seedsquare_donor",
  [string]$PayoutAddress = "g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh",
  [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land:443",
  [string]$ChainId = "onyx-1",
  [string]$GasFee = "300000ugnot",
  [string]$GasWanted = "15000000",
  [string]$MaxDeposit = "5000000ugnot",
  [switch]$InsecureEmptyPassword
)

$ErrorActionPreference = "Stop"
$gnokey = "$env:USERPROFILE\go\bin\gnokey.exe"
$realm = "gno.land/r/$Namespace/seedsquare"
$badgeRealm = "gno.land/r/$Namespace/seedbadge"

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

function Invoke-Call($TargetRealm, $Key, $Func, $ArgsList, $Send = "") {
  $cmdArgs = @(
    "maketx", "call",
    "-pkgpath", $TargetRealm,
    "-func", $Func,
    "-gas-fee", $GasFee,
    "-gas-wanted", $GasWanted,
    "-max-deposit", $MaxDeposit,
    "-chainid", $ChainId,
    "-remote", $RpcUrl,
    "-broadcast"
  )
  if ($Send -ne "") { $cmdArgs += @("-send", $Send) }
  foreach ($a in $ArgsList) { $cmdArgs += @("-args", $a) }
  if ($InsecureEmptyPassword) { $cmdArgs += "-insecure-password-stdin" }
  $cmdArgs += $Key
  Write-Host "-> $TargetRealm.$Func ($($ArgsList -join ', ')) [$Send]" -ForegroundColor Cyan
  Invoke-Gnokey $gnokey $cmdArgs ([bool]$InsecureEmptyPassword)
}

Write-Host "Checking Onyx RPC status ($RpcUrl)..." -ForegroundColor Cyan
$statusUrl = $RpcUrl.TrimEnd('/') -replace ':443$', ''
$status = Invoke-RestMethod "$statusUrl/status" -TimeoutSec 10
Write-Host "Onyx RPC OK at block $($status.result.sync_info.latest_block_height)" -ForegroundColor Green

# 1. Create short Round #2 (duration = 15 blocks, matching pool = 5 GNOT)
Invoke-Call $realm $OrganizerKey "CreateRound" @(
  "SeedSquare Quick Settlement Demo",
  "End-to-end finalized quadratic funding payout & builder badge proof on Onyx.",
  "1", "15", "5000", "1000000", "0"
) "5000000ugnot"

$countOut = (& $gnokey query -remote $RpcUrl -data "$realm.GetRoundCount()" "vm/qeval") -join ""
if ($countOut -match '\((\d+)\s+uint64\)') {
  $roundId = $Matches[1]
} else {
  throw "Could not parse round ID from $countOut"
}
Write-Host "Created Round #$roundId" -ForegroundColor Green

# 2. Register & approve 2 demo projects (Whale Target vs Community Commons)
Invoke-Call $realm $OrganizerKey "RegisterProject" @($roundId, $PayoutAddress, "Whale Target Demo", "Single-donor baseline project", "https://github.com/panzauto46-bot/seedsquare")
Invoke-Call $realm $OrganizerKey "RegisterProject" @($roundId, $PayoutAddress, "Community Commons", "Multi-donor open-source commons", "https://github.com/panzauto46-bot/seedsquare")

$roundJsonRaw = (& $gnokey query -remote $RpcUrl -data "$realm.GetRoundJSON($roundId)" "vm/qeval") -join ""
$jsonMatch = [regex]::Match($roundJsonRaw, '^\(("[\s\S]*")\s+string\)$', [System.Text.RegularExpressions.RegexOptions]::Multiline)
if (-not $jsonMatch.Success) {
  $p1 = "5"; $p2 = "6"
} else {
  $parsed = (ConvertFrom-Json (ConvertFrom-Json $jsonMatch.Groups[1].Value))
  $p1 = [string]$parsed.projects[0].id
  $p2 = [string]$parsed.projects[1].id
  $endBlock = [int64]$parsed.endBlock
}

Invoke-Call $realm $OrganizerKey "ApproveProject" @($roundId, $p1, "true")
Invoke-Call $realm $OrganizerKey "ApproveProject" @($roundId, $p2, "true")

# 3. Contribute (Whale 2 GNOT to P1; Crowd 1 GNOT + 1 GNOT to P2)
Invoke-Call $realm $OrganizerKey "Contribute" @($roundId, $p1) "2000000ugnot"
Invoke-Call $realm $DonorKey "Contribute" @($roundId, $p2) "1000000ugnot"
Invoke-Call $realm $OrganizerKey "Contribute" @($roundId, $p2) "1000000ugnot"

# 4. Wait until chain height exceeds EndBlock
if ($endBlock) {
  while ($true) {
    $now = [int64](Invoke-RestMethod "$statusUrl/status" -TimeoutSec 10).result.sync_info.latest_block_height
    if ($now -gt $endBlock) { break }
    Write-Host "Waiting for EndBlock ($now / $endBlock)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 3
  }
}

# 5. Finalize round, pull payout for Community Commons, and claim Funded Builder badge
Invoke-Call $realm $OrganizerKey "FinalizeRound" @($roundId)
Invoke-Call $realm $OrganizerKey "ClaimPayout" @($roundId, $p2)
Invoke-Call $badgeRealm $OrganizerKey "ClaimBuilderBadge" @($roundId, $p2)

Write-Host "Completed full lifecycle for Round #$roundId ($realm) + Builder Badge ($badgeRealm)!" -ForegroundColor Green
