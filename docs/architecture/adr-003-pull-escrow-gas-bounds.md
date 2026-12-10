# ADR-003: Pull-Payment Escrow, CEI Security Pattern & Gas-Bounded Finalization

## Status
Accepted

## Context
- **Problem:** Mengelola dana `ugnot` milik Organizer (matching pool) dan Kontributor (direct donations) di dalam smart contract memunculkan risiko kritis: *reentrancy*/klaim ganda, dana nyangkut jika tidak ada proyek yang lolos matching, atau kehabisan gas saat distribusi otomatis (*push loop*).
- **Constraints:** Menggunakan modul `chain/banker` Gno (`BankerTypeOriginSend` untuk menerima dana masuk dan `BankerTypeRealmSend` untuk pencairan keluar dari saldo realm).

## Options Considered
| Option | Pros | Cons | Complexity |
|--------|------|------|------------|
| **Opt A:** Auto-Push saat `FinalizeRound` (loop transfer ke semua proyek) | Builder tidak perlu klik claim | Satu alamat penerima bermasalah atau list proyek besar bisa membuat `FinalizeRound` gagal/kehabisan gas | Low |
| **Opt B:** Pull-Payment (`ClaimPayout`) + CEI Pattern + `ClaimOrganizerRemainder` | Aman dari DoS distribusi; isolasi risiko per proyek; biaya gas finalisasi terukur | Builder dan Organizer perlu 1 transaksi tambahan untuk claim | Medium |

## Decision
Menggunakan **Opt B**:
1. Dana donasi langsung dan *matching pool* disimpan dalam escrow milik realm `seedsquare`.
2. `FinalizeRound(cur realm, roundID)` bersifat *permissionless* setelah `BlockHeight > EndBlock` dan hanya menghitung serta mengunci nilai `MatchedAmount` serta `UnclaimedRemainder`.
3. `ClaimPayout(cur realm, roundID, projectID)` dan `ClaimOrganizerRemainder(cur realm, roundID)` menerapkan pola **Checks-Effects-Interactions (CEI)**: validasi status & pemanggil (`OriginCaller`/`PreviousRealm`), tandai `Claimed = true` / `RemainderClaimed = true` **sebelum** memanggil `banker.SendCoins()`.

## Rationale
- Mencegah seluruh ronde gagal difinalisasi hanya karena satu alamat penerima bermasalah.
- Menjamin invarian konservasi dana ($\sum \text{Matched}(p) + \text{UnclaimedRemainder} = \text{MatchingPool}$) sehingga tidak ada `ugnot` yang terkunci permanen di kontrak.

## Consequences
- **Positive:** Ketahanan keamanan tinggi, mudah diuji secara unit test pada `seedsquare_test.gno`.
- **Negative:** Menambah satu langkah UI ("Claim Grant") bagi pembuat proyek di portal `/manage`.
- **Mitigation:** Sediakan tombol "Claim Payout" yang jelas baik di Web App maupun `txlink` di `Render()` `gnoweb`.

## Revisit Trigger
- Tidak perlu diubah kecuali protokol bermigrasi ke token GRC20 yang memerlukan interface transfer khusus (`Transfer` vs `Banker`).
