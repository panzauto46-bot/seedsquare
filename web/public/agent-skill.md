---
name: seedsquare-onyx-agent
description: Operate, inspect, contribute to, or compose with SeedSquare's Pairwise Anti-Collusion Quadratic Funding protocol on Gno.land Onyx Testnet (`onyx-1`).
---

# SeedSquare Agent Playbook (`onyx-1`)

Use this playbook when helping a user inspect rounds, support open-source projects, register a project, or compose `qfmath` / `svgchart` inside Gno smart contracts.

## Safety Rule

Never sign or broadcast `gnokey maketx` spending user funds without explicit confirmation of the exact amount, target project ID, and key name.

## 1. Inspect Live Round State

```sh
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
