# ADR-001: Integer-Only Pairwise Anti-Collusion QF & Block-Height Conviction Boost

## Status
Accepted

## Context
- **Problem:** Quadratic Funding (QF) standar $\left(\sum \sqrt{c}\right)^2 - \sum c$ rentan terhadap *collusion ring* (2+ dompet berkoordinasi mendanai himpunan proyek yang sama) serta *last-second sniping*. Selain itu, smart contract GnoVM harus 100% deterministik di seluruh validator node tanpa ketergantungan pada aritmatika *floating-point* yang berisiko memicu inkonsistensi konsensus.
- **Constraints:** Deadline hackathon 18 Des 2026 (08:00 WIB), batas gas per blok Gno.land saat `FinalizeRound`, serta kebutuhan agar simulator frontend TypeScript menghasilkan angka yang identik hingga unit terkecil (`ugnot`) dengan kontrak Gno.

## Options Considered
| Option | Pros | Cons | Complexity |
|--------|------|------|------------|
| **Opt A:** Standard QF (CLR) saja | Sederhana, gas $O(U \cdot P)$, cepat diimplementasikan | Mudah dieksploitasi kolusi 2 dompet; terlalu mirip dengan rival (`Matchwell`) | Low |
| **Opt B:** Integer Pairwise-Bounded QF + Block-Height Conviction Boost (`SCALE = 10^6`) | Menekan kolusi >90%, tahan flash attack, 100% deterministik, diferensiasi kuat di mata juri | Kompleksitas komputasi $O(U^2 \cdot P)$ pada finalisasi, butuh pembatasan kapasitas ronde | Medium |
| **Opt C:** Off-chain ZK/MACI proof verification on-chain | Privasi & anti-kolusi kriptografis penuh | Tidak realistis selesai & teruji penuh dalam 6 hari di GnoVM | High |

## Decision
Menggunakan **Opt B**: seluruh perhitungan alokasi pada `p/<ns>/qfmath` dan mirror `web/src/domain/allocationEngine.ts` menggunakan **integer-only Newton-Raphson `ISqrt`** dengan faktor skala fixed-point `SCALE = 1_000_000`, mode default **Pairwise-Bounded Anti-Collusion QF** ($k_{i,j} = \frac{M}{M + P_{i,j}}$ di mana $P_{i,j} = \sum_{p'} \sqrt{c_{i,p'} c_{j,p'}}$ mencakup seluruh proyek yang didanai bersama oleh pasangan $(i,j)$), serta **Block-Height Conviction Boost** opsional.

## Rationale
- Formula Pairwise dengan penjumlahan $P_{i,j}$ di semua proyek (termasuk proyek yang sedang dihitung) menjamin batas atas kontribusi pasangan $\sum_p k_{i,j}\sqrt{c_{i,p}c_{j,p}} < M$ secara matematis.
- Penggunaan `int64` / `uint64` murni menjaga determinisme GnoVM dan mempermudah verifikasi lintas bahasa antara Gno (`qfmath_test.gno`) dan TypeScript (`allocationEngine.test.ts`).
- Menjawab langsung kriteria **Technical Quality (40%)** dan **Creativity (20%)**.

## Consequences
- **Positive:** Anti-whale + anti-kolusi terbukti secara matematis; cocok menjadi inti narasi video demo 2 menit.
- **Negative:** Komputasi finalisasi berskala kuadratik terhadap jumlah kontributor unik dalam satu ronde ($O(U^2 \cdot P)$).
- **Mitigation:** Terapkan batas eksplisit `MAX_PROJECTS_PER_ROUND = 25`, `MAX_CONTRIBUTORS_PER_ROUND = 100`, dan donasi minimum `100_000 ugnot` (0.1 GNOT) agar gas finalisasi selalu berada jauh di bawah batas blok.

## Revisit Trigger
- Jika pada mainnet pasca-hackathon satu ronde membutuhkan $> 100$ kontributor unik per ronde, lakukan refactor ke *epoch/batch finalization* atau *pre-computed pairwise matrix* per transaksi `Contribute`.
