<p align="left">
  <img src="docs/assets/logo.svg" alt="SeedSquare logo" width="56" height="56" />
</p>

# SeedSquare

> **Pairwise Anti-Collusion Quadratic Funding, Block-Height Conviction Boost & On-Chain SVG Analytics on Gno.land.**

**Live Web App & Simulator:** [https://seedsquare.vercel.app](https://seedsquare.vercel.app)  
**Agent-Ready Endpoints:** [`/llms.txt`](https://seedsquare.vercel.app/llms.txt) · [`/agent-skill.md`](https://seedsquare.vercel.app/agent-skill.md) *(or click **Copy for your agent** in the UI)*  
**Gno.land Mainnet (`gnoland-1`):** [https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare](https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare) (`gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare`) · [GPAS Status](https://gpas.gno.land)  
**Live Onyx Hub (`onyx-1` `gnoweb`):** [https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare](https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare) · [Live Pilot Round #1](https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare:round/1) · [On-Chain Badges](https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge)  
**Repository:** [https://github.com/panzauto46-bot/seedsquare](https://github.com/panzauto46-bot/seedsquare)

<p align="center">
  <img src="docs/assets/home-preview.png" alt="SeedSquare Zero-Scroll Monochrome Hub" width="49%" />
  <img src="docs/assets/simulator-preview.png" alt="SeedSquare Pairwise QF Matching Simulator" width="49%" />
</p>

**SeedSquare** solves two core failure modes of open-source and community capital allocation:
1. **Whale Monopoly:** A single large donor cannot hijack a matching pool (`1 donor = 0 matching`).
2. **Sybil & Collusion Rings:** Standard Quadratic Funding is vulnerable when two or more coordinated wallets co-fund the same projects. SeedSquare implements **deterministic integer-only Pairwise-Bounded QF** plus optional **Block-Height Conviction Weights**, cutting coordinated collusion share by **>90%** directly inside Gno smart contracts.

---

## Architecture Overview (4 Composable Gno Modules + Stateless Web App)

```text
contracts/
├── p/qfmath      --> Pure dependency-free integer math (ISqrt, 128-bit MulDiv, Conviction, Pairwise QF, Cap)
├── p/svgchart    --> Pure reusable SVG generator (BarChart, ComparisonCard, ContributorBadge, XML Escaper)
├── r/seedsquare  --> Multi-round escrow, approval gate, contributions, finalization, CEI pull-payouts, Render()
└── r/seedbadge   --> Cross-realm consumer importing seedsquare & svgchart to mint verified SVG proof badges

web/              --> Stateless React + TypeScript + Adena Wallet dApp & Interactive Collusion Simulator
```

### Why Composable Packages?
Other builders on Gno.land can import `p/<ns>/qfmath` for deterministic capital allocation or `p/<ns>/svgchart` to render safe base64-embedded SVG charts inside any realm's `gnoweb` `Render()` view.

---

## Verified Math & Benchmark Comparison

With a `1,000 GNOT` matching pool, `PairwiseM = 10 GNOT`, and `ConvictionMaxBPS = 0`:

| Project Scenario | Direct Raised | Standard QF Match | Pairwise QF Match | Effect |
| :--- | :---: | :---: | :---: | :--- |
| **1 Whale** (`100 GNOT`) | `100 GNOT` | `0.00 GNOT` | **`0.00 GNOT` (0.00%)** | Single-donor immunity |
| **10 Crowd Donors** (`10 GNOT` each) | `100 GNOT` | `818.18 GNOT` | **`961.16 GNOT` (96.12%)** | Grassroots support prioritized |
| **2 Colluding Accounts** (`50+50` across 2 projects) | `100 GNOT` | `90.91 GNOT` each | **`19.42 GNOT` (1.94%) each** | Shared overlap cuts collusion share **~79% of pool share / ~91% score** |

- **Exact Integer Determinism:** Zero `float64` anywhere. Pre-computes `s_i = ISqrt(c_i)` and uses 128-bit `MulDiv` so large `ugnot` inputs (`100,000+ GNOT`) never overflow `uint64`.
- **Parity Guarantee:** `web/src/domain/allocationEngine.ts` mirrors `p/qfmath` in pure `BigInt`, verified to `1 ugnot` accuracy (`961_162_045n`, `19_418_977n`, `remainder = 1n`).

---

## Security & Gas Protections

- **Checks-Effects-Interactions (CEI) Pull Escrow:** `ClaimPayout` and `ClaimOrganizerRemainder` mark `Claimed = true` before calling `banker.NewBanker(banker.BankerTypeRealmSend, cur)`.
- **EOA Call Verification:** `CreateRound`, `TopUpMatchingPool`, and `Contribute` require `cur.Previous().IsUserCall()` before reading `unsafe.OriginSend()`.
- **Bounded Execution:** `MaxProjectsPerRound = 25`, `MaxContributorsPerRound = 100`, `MinContributionUgnot = 100_000` (0.1 GNOT).
- **SVG Injection Immunity:** All dynamic strings pass through `svgchart.EscapeXML()` and are embedded via `data:image/svg+xml;base64,...` compliant with `gnoweb`'s `AllowSvgDataImage` policy.

---

## Quickstart & Testing

### 1. Run All Contract & Web Parity Tests
```powershell
.\scripts\test-all.ps1
```
Runs:
- `gno test -v ./p/qfmath ./p/svgchart ./r/seedsquare ./r/seedbadge` (**45 Gno tests**)
- `npx vitest run` (**9 Vitest tests**: 6 BigInt parity + 3 agent prompt tests)
- `npx tsc --noEmit` + `npm run build`

### 2. Run Locally (`gnodev` + Web App)
```powershell
# Terminal 1: Start local Gno node + gnoweb on http://127.0.0.1:8888
.\scripts\start-gnodev.ps1

# Terminal 2: Start Web App + Collusion Simulator
cd web
npm run dev
```

### 3. Deploy to Onyx Testnet (`onyx-1`)
See [`docs/DEPLOYMENTS.md`](docs/DEPLOYMENTS.md) for the one-command `deploy-onyx.ps1` and `seed-demo-round.ps1` runbook.
