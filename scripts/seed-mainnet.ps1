# SeedSquare Mainnet Round Seeding Script (gnoland-1)
# IMPORTANT: Run ONLY after all 4 modules (qfmath, svgchart, seedsquare, seedbadge)
# show "live" on https://gpas.gno.land so the deployer's GNOT balance is preserved
# for GPAS storage deposits.
param(
  [string]$Namespace = "g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh",
  [string]$OrganizerKey = "seedsquare_org",
  [string]$DonorKey = "seedsquare_donor",
  [string]$PayoutAddress = "g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh",
  [string]$RpcUrl = "https://rpc.gno.land:443",
  [string]$ChainId = "gnoland-1",
  [string]$GasFee = "300000ugnot",
  [string]$GasWanted = "15000000",
  [string]$MaxDeposit = "5000000ugnot",
  [switch]$InsecureEmptyPassword
)

$ErrorActionPreference = "Stop"
$gnokey = "$env:USERPROFILE\go\bin\gnokey.exe"
$realm = "gno.land/r/$Namespace/seedsquare"
$badgeRealm = "gno.land/r/$Namespace/seedbadge"

# Pre-flight GPAS check: refuse to broadcast any tx while seedsquare or seedbadge is still inert
foreach ($targetRealm in @($realm, $badgeRealm)) {
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  $renderOut = (& $gnokey query -remote $RpcUrl -data "${targetRealm}:" "vm/qrender" 2>&1) -join "`n"
  $renderExit = $LASTEXITCODE
  $ErrorActionPreference = $prevPref
  if ($renderExit -ne 0 -or $renderOut -match "InvalidPkgPathError|package not found") {
    throw "Realm $targetRealm is still in GPAS review queue (inert). Wait until https://gpas.gno.land shows live before seeding."
  }
}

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

# 1. Create Mainnet Pilot Round #1 with 5 GNOT matching pool (Mode 1 = Pairwise QF, 50% conviction, M = 1 GNOT)
$prevPref = $ErrorActionPreference
$ErrorActionPreference = "Continue"
$cntOut = (& $gnokey query -remote $RpcUrl -data "$realm.GetRoundCount()" "vm/qeval" 2>$null) -join ""
$ErrorActionPreference = $prevPref

if ($cntOut -notmatch '\(0 uint64\)') {
  Write-Host "Round #1 already exists on $realm ($cntOut), continuing..." -ForegroundColor Yellow
} else {
  Invoke-Call $realm $OrganizerKey "CreateRound" @(
    "SeedSquare Mainnet Pilot Round",
    "Pairwise Anti-Collusion Quadratic Funding live on Gno.land mainnet.",
    "1", "100000", "5000", "1000000", "0"
  ) "5000000ugnot"

  # 2. Register 4 benchmark projects
  Invoke-Call $realm $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Apex Yield Vault", "Single-whale benchmark target", "https://github.com/panzauto46-bot/seedsquare")
  Invoke-Call $realm $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Open Gno Indexer Kit", "Grassroots developer tooling backed by independent contributors", "https://github.com/panzauto46-bot/seedsquare")
  Invoke-Call $realm $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Mirror Farm Alpha", "Coordinated pair test project A", "https://github.com/panzauto46-bot/seedsquare")
  Invoke-Call $realm $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Mirror Farm Beta", "Coordinated pair test project B", "https://github.com/panzauto46-bot/seedsquare")
}

# 3. Approve all 4 projects
foreach ($projId in @("1", "2", "3", "4")) {
  Invoke-Call $realm $OrganizerKey "ApproveProject" @("1", $projId, "true")
}

# 4. Multi-wallet live contributions (Single Whale vs Grassroots vs Coordinated Pair)
Invoke-Call $realm $OrganizerKey "Contribute" @("1", "1") "2000000ugnot"
Invoke-Call $realm $DonorKey "Contribute" @("1", "2") "1500000ugnot"
Invoke-Call $realm $OrganizerKey "Contribute" @("1", "2") "1000000ugnot"
Invoke-Call $realm $DonorKey "Contribute" @("1", "3") "500000ugnot"
Invoke-Call $realm $DonorKey "Contribute" @("1", "4") "500000ugnot"
Invoke-Call $realm $OrganizerKey "Contribute" @("1", "3") "500000ugnot"
Invoke-Call $realm $OrganizerKey "Contribute" @("1", "4") "500000ugnot"

# 5. Claim live on-chain contributor SVG proof badge for DonorKey
Invoke-Call $badgeRealm $DonorKey "ClaimContributorBadge" @("1")

Write-Host "Seeded Mainnet Round #1 and claimed contributor badge on $ChainId ($Namespace)." -ForegroundColor Green
