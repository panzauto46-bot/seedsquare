param(
  [Parameter(Mandatory=$true)][string]$Namespace,
  [Parameter(Mandatory=$true)][string]$OrganizerKey,
  [Parameter(Mandatory=$true)][string]$DonorKey,
  [Parameter(Mandatory=$true)][string]$PayoutAddress,
  [string]$RpcUrl = "https://rpc.onyx.testnets.gno.land",
  [string]$ChainId = "onyx-1",
  [string]$GasFee = "1000000ugnot",
  [string]$GasWanted = "10000000"
)

$ErrorActionPreference = "Stop"
$gnokey = "$env:USERPROFILE\go\bin\gnokey.exe"
$realm = "gno.land/r/$Namespace/seedsquare"

function Invoke-Call($Key, $Func, $ArgsList, $Send = "") {
  $cmdArgs = @(
    "maketx", "call",
    "-pkgpath", $realm,
    "-func", $Func,
    "-gas-fee", $GasFee,
    "-gas-wanted", $GasWanted,
    "-chainid", $ChainId,
    "-remote", $RpcUrl,
    "-broadcast"
  )
  if ($Send -ne "") { $cmdArgs += @("-send", $Send) }
  foreach ($a in $ArgsList) { $cmdArgs += @("-args", $a) }
  $cmdArgs += $Key
  Write-Host "-> $Func ($($ArgsList -join ', ')) [$Send]" -ForegroundColor Cyan
  & $gnokey @cmdArgs
  if ($LASTEXITCODE -ne 0) { throw "Call $Func failed" }
}

# 1. Create Round #1 with 1,000 GNOT matching pool (Mode 1 = Pairwise QF, 50% conviction, M = 10 GNOT)
Invoke-Call $OrganizerKey "CreateRound" @(
  "SeedSquare Onyx Pilot Round",
  "Anti-whale and anti-collusion quadratic funding benchmark on Onyx.",
  "1", "20000", "5000", "10000000", "0"
) "1000000000ugnot"

# 2. Register 4 demo projects
Invoke-Call $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Apex Yield Vault", "Single-whale benchmark target", "https://github.com/seedsquare/demo")
Invoke-Call $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Open Gno Indexer Kit", "Grassroots developer tooling backed by independent contributors", "https://github.com/seedsquare/demo")
Invoke-Call $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Mirror Farm Alpha", "Coordinated pair test project A", "https://github.com/seedsquare/demo")
Invoke-Call $OrganizerKey "RegisterProject" @("1", $PayoutAddress, "Mirror Farm Beta", "Coordinated pair test project B", "https://github.com/seedsquare/demo")

# 3. Approve all 4 projects
foreach ($pid in @("1", "2", "3", "4")) {
  Invoke-Call $OrganizerKey "ApproveProject" @("1", $pid, "true")
}

# 4. Execute demo contributions
Invoke-Call $DonorKey "Contribute" @("1", "2") "10000000ugnot"
Invoke-Call $OrganizerKey "Contribute" @("1", "1") "100000000ugnot"

Write-Host "Seeded Round #1 on $realm ($ChainId)." -ForegroundColor Green
