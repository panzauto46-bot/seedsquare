# SeedSquare — 2-Minute Judge Demo Video Script

**Target Duration:** `2:00` (1080p, clear English narration + on-screen highlights)

---

## Shot-by-Shot Storyboard

| Time | Screen Action | Voiceover / On-Screen Script |
| :--- | :--- | :--- |
| **0:00 – 0:20** | Open **SeedSquare Home (`/`)** showing the hero comparison (`1 Whale = 0.00 GNOT` vs. `10 Crowd = 961.16 GNOT`). | *"Public goods funding often breaks in two ways: one whale dominates with a single huge deposit, or two Sybil wallets collude across projects to drain standard Quadratic Funding pools. This is **SeedSquare**, a composable Pairwise Anti-Collusion Quadratic Funding protocol built on Gno.land."* |
| **0:20 – 0:55** | Click **Launch collusion simulator (`/simulator`)**. Click **Load benchmark**. Point to the Standard QF vs. Pairwise QF comparison chart, then toggle Conviction Bonus and Pairwise M sliders. | *"Let's prove the math live. With a 1,000 GNOT matching pool: 1 whale donating 100 GNOT triggers zero matching. Two colluding wallets co-funding Projects C and D capture 18.2% under standard QF—but SeedSquare's pairwise penalty slashes their collusion share by over 90%, channeling 96.1% to the 10-donor community project. And the TypeScript simulator matches our Gno contract to the exact `ugnot`."* |
| **0:55 – 1:25** | Switch to **Round Detail (`/round/1`)**, click **Fund project** -> **Adena Wallet**, then click **Open on-chain gnoweb SVG** to show `Render()` in Onyx `gnoweb`. | *"Contributors donate directly in `ugnot` with Adena Wallet or via `txlink` on `gnoweb`. Because SeedSquare includes `p/svgchart`, the round leaderboard and Whale-vs-Crowd charts render as pure on-chain SVG directly inside `gnoweb`—with zero backend database."* |
| **1:25 – 1:48** | Open **Badges (`/badges`)** showing `Tavern Patron` & `Funded Builder`, then switch to terminal running `.\scripts\test-all.ps1` (`45/45` Gno tests + `6/6` Vitest parity tests PASS). | *"SeedSquare is built as four composable modules: `qfmath` and `svgchart` are reusable pure packages, `seedsquare` handles pull-escrow rounds, and `seedbadge` queries `seedsquare` cross-realm to mint verified on-chain SVG proof badges—all backed by 51 automated tests."* |
| **1:48 – 2:00** | Show `README.md`, Onyx links, and GitHub repo URL. | *"Fair capital allocation, anti-whale, anti-collusion, and 100% deterministic in Gno. Thanks for watching SeedSquare."* |
