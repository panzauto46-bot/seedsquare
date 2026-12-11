# SeedSquare — DoraHacks Submission Kit

## Mainnet Header (Paste at Top of DoraHacks Details)

```text
Mainnet deployment link: https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare
Mainnet realm or package path: gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare
```

Copy-paste these concise, judge-verified fields directly into the **Gnome Tavern Hackathon | Gno.land** submission form on DoraHacks.

---

## Project Name
`SeedSquare`

## One-Line Tagline
Deterministic Pairwise Anti-Collusion Quadratic Funding, Block-Height Conviction Boost & On-Chain SVG Analytics on Gno.land.

## Live Links (Verified)
- **Gno.land Mainnet Realm (`gnoland-1`):** https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare
- **Mainnet Package Status (GPAS):** https://gpas.gno.land
- **Live Web App & Simulator:** https://seedsquare.vercel.app
- **GitHub Repository:** https://github.com/panzauto46-bot/seedsquare
- **Live Onyx Realm Hub (`gnoweb`):** https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare
- **Live Pilot Round #1 (Open) + SVG Chart:** https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare:round/1
- **Settled Round #2 (Finalized & Claimed Payout):** https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare:round/2
- **On-Chain SVG Badges (`seedbadge`):** https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge
- **Agent Spec (`llms.txt`):** https://seedsquare.vercel.app/llms.txt

---

## Detailed Description (Copy-Ready)

### Problem
Community grant pools on-chain usually fail in two ways:
1. **Whale Monopoly:** One large backer dominates matching funds.
2. **Sybil & Collusion Rings:** Standard Quadratic Funding (QF) rewards wallets that coordinate across overlapping projects.

### Solution — SeedSquare
SeedSquare is a **4-module composable Gno protocol** live on **Gno.land Onyx Testnet (`onyx-1`)** alongside a stateless **React + Adena Web App**:
- **`p/qfmath` (Pure Package):** Deterministic integer-only **Pairwise-Bounded QF**, **128-bit overflow-safe `MulDiv`**, **Block-Height Conviction Boost**, and **Cap Redistribution** — zero floating-point arithmetic.
- **`p/svgchart` (Pure Package):** Reusable SVG BarCharts, Comparison Cards, and Proof Badges with strict XML escaping embedded as `data:image/svg+xml;base64,...` for native `gnoweb` rendering.
- **`r/seedsquare` (Realm):** Multi-round escrow, organizer approval gates, EOA call verification, permissionless finalization, and Checks-Effects-Interactions (CEI) pull payouts.
- **`r/seedbadge` (Realm):** Cross-realm consumer importing `seedsquare` & `svgchart` to mint verified `Early Seed`, `Tavern Patron`, and `Funded Builder` SVG proof badges.

### Verified Math Benchmark (`1,000 GNOT` Pool)
| Scenario | Direct Raised | Standard QF Match | Pairwise QF Match | Effect |
| :--- | :---: | :---: | :---: | :--- |
| **1 Whale (`100 GNOT`)** | `100 GNOT` | `0.00 GNOT` | **`0.00 GNOT` (0%)** | Single-donor immunity |
| **10 Crowd (`10 GNOT` each)** | `100 GNOT` | `818.18 GNOT` | **`961.16 GNOT` (96.1%)** | Grassroots prioritized |
| **2 Colluders (`50+50` x 2)** | `100 GNOT` | `90.91 GNOT` each | **`19.42 GNOT` each** | Collusion share cut **>78%** |

### Agent-Ready & Composable
- Click **"Copy for your agent"** directly in the UI to copy live `gnokey` / Gno SDK prompts, or read `https://seedsquare.vercel.app/llms.txt`.
- Verified **45/45 `gno test`** + **9/9 Vitest BigInt parity tests** (`1 ugnot` exact parity with `p/qfmath`).
