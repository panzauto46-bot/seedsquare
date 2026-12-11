---
name: seedsquare-agent
description: Operate, inspect, contribute to, or compose with SeedSquare's Pairwise Anti-Collusion Quadratic Funding protocol on Gno.land Mainnet (`gnoland-1`) and Onyx Testnet (`onyx-1`).
---

# SeedSquare Agent Playbook (`gnoland-1` Mainnet & `onyx-1` Testnet)

Use this playbook when helping a user inspect rounds, support open-source projects, register a project, or compose `qfmath` / `svgchart` inside Gno smart contracts.

## Networks & Canonical Paths

All 4 SeedSquare modules share identical package/realm paths across both networks:
- **Gno.land Mainnet (`gnoland-1`):** RPC `https://rpc.gno.land:443` · Explorer `https://gno.land` · GPAS `https://gpas.gno.land`
- **Onyx Testnet (`onyx-1`, active seeded pilot rounds):** RPC `https://rpc.onyx.testnets.gno.land:443` · Explorer `https://onyx.testnets.gno.land`

## Safety Rule

Never sign or broadcast `gnokey maketx` spending user funds without explicit confirmation of the exact amount, target project ID, network (`gnoland-1` vs `onyx-1`), and key name.

## 1. Inspect Live Round State (`gnoland-1` or `onyx-1`)

```sh
# Mainnet (once GPAS status is live)
gnokey query -remote https://rpc.gno.land:443 \
  -data "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare.GetRoundCount()" \
  vm/qeval

# Onyx Testnet (live seeded rounds)
gnokey query -remote https://rpc.onyx.testnets.gno.land:443 \
  -data "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare.GetRoundJSON(1)" \
  vm/qeval
```

## 2. Support a Project (`Contribute`)

```sh
gnokey maketx call \
  -pkgpath gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare \
  -func Contribute \
  -args 1 -args <PROJECT_ID> \
  -send 1000000ugnot \
  -gas-fee 300000ugnot -gas-wanted 10000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  -broadcast <YOUR_KEY>
```

## 3. Register a Project (`RegisterProject`)

```sh
gnokey maketx call \
  -pkgpath gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare \
  -func RegisterProject \
  -args 1 -args <PAYOUT_G1_ADDRESS> -args "<PROJECT_TITLE>" -args "<SUMMARY>" -args "<REPO_URL>" \
  -gas-fee 300000ugnot -gas-wanted 10000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  -broadcast <YOUR_KEY>
```

## 4. Mint an On-Chain Contributor SVG Badge

```sh
gnokey maketx call \
  -pkgpath gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge \
  -func ClaimContributorBadge \
  -args 1 \
  -gas-fee 300000ugnot -gas-wanted 10000000 \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 \
  -broadcast <YOUR_KEY>
```

## 5. Compose `qfmath` & `svgchart` in External Gno Realms

```go
import (
	"gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/qfmath"
	"gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/svgchart"
)
```
