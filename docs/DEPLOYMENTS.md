# SeedSquare Deployments & Onyx Testnet Runbook

**Target Network:** Gno.land Onyx Testnet (`onyx-1`)  
**RPC Endpoint:** `https://rpc.onyx.testnets.gno.land` (Fallback: `https://rpc.latest.testnets.gno.land:443`)  
**Web / Explorer (`gnoweb`):** `https://onyx.testnets.gno.land`  
**Testnet Faucet:** `https://onyx.testnets.gno.land/faucet`

---

## Module Dependency Order

Deploy the four modules in strict dependency order so imports resolve on-chain:

| Order | Module | Canonical Path | Purpose | Status |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `contracts/p/qfmath` | `gno.land/p/<namespace>/qfmath` | Pure integer Pairwise QF, Conviction, Cap allocator | Ready (14/14 tests PASS) |
| 2 | `contracts/p/svgchart` | `gno.land/p/<namespace>/svgchart` | Pure-Gno SVG chart & badge generator with XML escaping | Ready (10/10 tests PASS) |
| 3 | `contracts/r/seedsquare` | `gno.land/r/<namespace>/seedsquare` | Multi-round escrow, approval, finalization, pull payouts | Ready (15/15 tests PASS) |
| 4 | `contracts/r/seedbadge` | `gno.land/r/<namespace>/seedbadge` | Cross-realm badge consumer importing `seedsquare` & `svgchart` | Ready (6/6 tests PASS) |

---

## One-Command Onyx Deployment

1. Create and fund a `gnokey` account via `https://onyx.testnets.gno.land/faucet`:
   ```powershell
   gnokey add seedsquare_org
   gnokey add seedsquare_donor
   ```
2. Deploy all four modules under your Onyx namespace:
   ```powershell
   .\scripts\deploy-onyx.ps1 -Namespace <your_namespace> -KeyName seedsquare_org
   ```
3. Seed the live Whale vs. Crowd vs. Collusion pilot round:
   ```powershell
   .\scripts\seed-demo-round.ps1 -Namespace <your_namespace> -OrganizerKey seedsquare_org -DonorKey seedsquare_donor
   ```
4. Update `web/src/config/network.ts` (`seedsquareRealmPath`, `seedbadgeRealmPath`) with `<your_namespace>` and rebuild `web/dist` for static hosting.

---

## Verified On-Chain Record (Fill After Broadcasting Faucet-Funded Tx)

| Artifact | Path / URL | Transaction Hash |
| :--- | :--- | :--- |
| `qfmath` Package | `https://onyx.testnets.gno.land/p/<namespace>/qfmath` | `_Pending faucet broadcast_` |
| `svgchart` Package | `https://onyx.testnets.gno.land/p/<namespace>/svgchart` | `_Pending faucet broadcast_` |
| `seedsquare` Realm | `https://onyx.testnets.gno.land/r/<namespace>/seedsquare` | `_Pending faucet broadcast_` |
| `seedbadge` Realm | `https://onyx.testnets.gno.land/r/<namespace>/seedbadge` | `_Pending faucet broadcast_` |
| Web App Deployment | `_Pending static host (Vercel ready via vercel.json)_` | N/A |
