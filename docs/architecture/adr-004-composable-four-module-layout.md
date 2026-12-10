# ADR-004: Arsitektur Komposabel 4-Modul Gno & Clean Architecture Decomposition

## Status
Accepted

## Context
- **Problem:** Proyek hackathon bertipe single-file realm sering berantakan, sulit diuji, dan tidak memberi nilai adopsi bagi ekosistem. Di sisi lain, kriteria **Technical Quality (40%)** dan **Builder Retention Prize** (syarat *Adoption: at least one other project imports or uses it*) sangat menghargai pemisahan package reusable dan bukti composability antar-realm.
- **Constraints:** Keterbatasan ukuran file agar mudah direview (< 200 baris/file, < 80 baris/komponen UI), penamaan domain yang jelas tanpa folder generik (`utils`/`helpers`/`lib`), dan urutan deploy Gno (package harus ter-deploy sebelum realm yang meng-import-nya).

## Options Considered
| Option | Pros | Cons | Complexity |
|--------|------|------|------------|
| **Opt A:** Monolith 1 Realm (`r/seedsquare` saja) | Deploy sekali jalan, tanpa atur path antar-modul | Tidak bisa di-import proyek lain; sulit diuji terpisah; kalah bersaing dari top builds seperti `Chalkwall` & `CrossCheck` | Low |
| **Opt B:** 2 Pure Packages (`p/qfmath`, `p/svgchart`) + 2 Realms (`r/seedsquare`, `r/seedbadge`) dengan file terdekomposisi | Highly testable; reusable oleh developer Gno lain; membuktikan cross-realm composability nyata | Urutan deploy harus bertahap (`p` dulu baru `r`), perlu script deploy terautomasi | Medium |

## Decision
Menggunakan **Opt B** dengan pemecahan file berdasarkan tanggung jawab (*Single Responsibility Principle*):
- `contracts/p/qfmath/`: `types.gno`, `isqrt.gno`, `conviction.gno`, `standard_qf.gno`, `pairwise_qf.gno`, `allocator.gno`, `qfmath_test.gno`
- `contracts/p/svgchart/`: `escape.gno`, `barchart.gno`, `comparison_card.gno`, `badge_card.gno`, `svgchart_test.gno`
- `contracts/r/seedsquare/`: `types.gno`, `storage.gno`, `round.gno`, `contribute.gno`, `finalize.gno`, `payout.gno`, `query.gno`, `render.gno`, `seedsquare_test.gno`
- `contracts/r/seedbadge/`: `types.gno`, `mint.gno`, `render.gno`, `seedbadge_test.gno`
- Frontend dipisah berdasarkan bounded context (`domain/`, `chain/`, `wallet/`, `components/`, `pages/`), tanpa folder `lib/` atau `utils/`.

## Rationale
- `p/qfmath` dapat langsung dipakai oleh DAO atau platform grant lain di Gno.land.
- `p/svgchart` dapat dipakai oleh realm mana pun yang butuh grafik batang atau kartu badge di `gnoweb`.
- `r/seedbadge` menjadi bukti hidup di testnet bahwa `r/seedsquare` dan `p/svgchart` bisa dikonsumsi lintas realm.

## Consequences
- **Positive:** Kode bersih, mudah di-debug, skor tinggi di *Technical Quality*, dan memenuhi syarat *Adoption* di masa depan.
- **Negative:** Path import pada `gnomod.toml` di `seedsquare` dan `seedbadge` harus konsisten dengan namespace akun deployer di Onyx.
- **Mitigation:** Gunakan script `scripts/deploy-onyx.ps1` yang memvalidasi path namespace sebelum broadcast transaksi.

## Revisit Trigger
- Jika pada hari ke-3 `seedbadge` mengalami hambatan cross-realm API saat uji `onyx-1`, sederhanakan interface `seedsquare` (`GetUserContribution`, `IsProjectFunded`) sebelum mengubah struktur folder.
