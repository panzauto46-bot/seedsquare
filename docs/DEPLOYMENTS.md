# SeedSquare Deployments — Gno.land Mainnet & Onyx Testnet

## Gno.land Mainnet (`gnoland-1`) Deployment Record

**Target Network:** Gno.land Mainnet (`gnoland-1`)  
**RPC Endpoint:** `https://rpc.gno.land/`  
**Web / Explorer (`gnoweb`):** `https://gno.land`  
**GPAS Package Status:** `https://gpas.gno.land`  
**Deployer Namespace:** `g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh` *(same key as Onyx Testnet)*  

All 4 SeedSquare modules were published to Gno.land Mainnet (`gnoland-1`) via `MsgAddPackage` in strict dependency order:

| Order | Module | Mainnet Path & `gnoweb` URL | `MsgAddPackage` TX Hash / Block | GPAS Pipeline |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `contracts/p/qfmath` | `https://gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/qfmath` | `g+kDgeX850j/8nS2OKR3zeO6MzqxKn+EBDMN8bDOfcw=` (Block `2215333`) | `MsgAddPackage` confirmed (GPAS queue) |
| 2 | `contracts/p/svgchart` | `https://gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/svgchart` | `4Tc80GlxIl5b3i6GrPLqdKVHuVJfddVS8Z0Pr4LTfuY=` (Block `2215335`) | GPAS passed (`enabling` / auto-queue) |
| 3 | `contracts/r/seedsquare` | `https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare` | `LD2e1ZUK0Hh0wHkoIVUW4AyoBnmhu6JXpeUO5mOwwT0=` (Block `2215337`) | `MsgAddPackage` confirmed (GPAS queue) |
| 4 | `contracts/r/seedbadge` | `https://gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge` | `8BplNfYvWgKB9uYXIbQ4rslOnZ8A1wseY/qAOAQVWY4=` (Block `2215339`) | `MsgAddPackage` confirmed (GPAS queue) |

> **GPAS & Mainnet Seeding Note:** Gno.land Mainnet uses `inert` package submission with automatic **GPAS** verification (`https://gpas.gno.land`). Once all 4 modules transition to `live` on GPAS, run `.\scripts\seed-mainnet.ps1` (which includes an automatic pre-flight `vm/qrender` check) to initialize Mainnet Pilot Round #1. The web app (`https://seedsquare.vercel.app`) queries Mainnet first and automatically falls back to Onyx Testnet until Mainnet rounds are live.

---

## Onyx Testnet (`onyx-1`) — Live Interactive Demo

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

## Verified On-Chain Record (Live on Onyx Testnet `onyx-1`)

**Deployed Namespace:** `g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh`  
**Live Donor Address:** `g1dflnw8rkgazc07zla0rxtqpzhpmm2y8yerstmj`

| Artifact | Path / URL | Transaction Hash / Status |
| :--- | :--- | :--- |
| `qfmath` Package | `https://onyx.testnets.gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/qfmath` | `EAA6nHvNMWEnZmfbHllxIRbb2s/1J1Yj7gApeV6sCc0=` (Block `1766948`) |
| `svgchart` Package | `https://onyx.testnets.gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/svgchart` | `rddTo+zaiId9w+E7GchXwZ5X/vM5/Bv5tteldRPB7w0=` (Block `1766958`) |
| `seedsquare` Realm | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare` | `dzmPCT8Sm+w/vGodtSaC+An9R4Bg5UldmBV5j+zQvzs=` (Block `1766960`) |
| `seedbadge` Realm | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge` | `B4xIczaUGdjbpvwyyw/Ugc6hmhj/ThAVdlDjsA6KRpk=` (Block `1766962`) |
| Live Round #1 (`CreateRound`) | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare:round/1` | `c01Ha0hEmNhFs6FDSB9C51gPRVgNhYFq6Z4YC7pLje0=` (Block `1766984`) |
| Live Round #2 (`FinalizeRound` & `ClaimPayout`) | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare:round/2` | `6OXu+Y2XiwKjenkdI7KZa1av6ThPuuJWK9wDmx9FUoU=` / `Dw0SfvkFxI7kgJndyZrPoHrOaH/xfezjnWjntC0V0XE=` (Blocks `1767748–1767749`) |
| Contributor SVG Badge #1 | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge` | `GNdaA/G01BhMZss+VAU744EilwBfEjyT3j+K1u60OGg=` (Block `1767005`) |
| Funded Builder SVG Badge #2 | `https://onyx.testnets.gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge` | `MMUMcPOh2bj50yUUpKcbBwjOxo/HZxj2Ot43nf2Abjc=` (Block `1767750`) |
| Web App Deployment | `https://seedsquare.vercel.app` | Live (Vercel `READY`) |
