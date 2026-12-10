# ADR-002: Arsitektur Dual-UI (Native `gnoweb` SVG + Stateless React/Adena Web App)

## Status
Accepted

## Context
- **Problem:** Proyek hackathon Gno.land perlu terasa *Gno-native* bagi juri teknis yang memeriksa langsung di explorer (`onyx.testnets.gno.land`), namun tetap menarik, interaktif, dan mudah dicoba oleh pengguna umum dan pemegang Adena Wallet tanpa perlu menjalankan backend server tambahan.
- **Constraints:** Waktu eksekusi 6 hari; zero custom database/backend untuk menekan risiko kegagalan operasional dan biaya hosting; simulator interaktif harus responsif real-time saat slider digeser.

## Options Considered
| Option | Pros | Cons | Complexity |
|--------|------|------|------------|
| **Opt A:** Pure `gnoweb` Markdown + `txlink` saja | Zero hosting frontend, sangat ringan | Tidak bisa menjalankan slider simulator interaktif real-time; UX kalah dibanding top builds (`Emberhall`, `Rift Runner`) | Low |
| **Opt B:** Dual-UI (`gnoweb` dengan on-chain SVG + Stateless React/Vite/Adena Web App via ABCI RPC) | Transparan 100% on-chain di `gnoweb` sekaligus interaktif & modern di Web App; tanpa database backend | Harus menjaga konsistensi antara `qfmath.gno` dan `allocationEngine.ts`, serta memverifikasi rendering SVG di `gnoweb` Onyx | Medium |
| **Opt C:** Full-Stack Indexer + PostgreSQL + REST API + React | Query historis sangat cepat untuk ribuan ronde | Overkill untuk 6 hari, menambah *single point of failure*, rawan drift state terhadap chain | High |

## Decision
Menggunakan **Opt B**: setiap realm (`seedsquare` dan `seedbadge`) mengimplementasikan `Render(path string) string` dengan grafik SVG dari `p/<ns>/svgchart` dan `txlink`, sementara Web App React/TypeScript statis membaca state langsung via ABCI `qeval`/`qrender` (`web/src/chain/onyxRpcClient.ts`) dan mengeksekusi transaksi melalui **Adena Wallet** (`web/src/wallet/adenaWallet.ts`).

## Rationale
- Memenuhi **User Appeal (20%)** lewat simulator real-time tanpa mengorbankan keaslian Gno (`gnoweb` native).
- Menghilangkan kebutuhan server backend/database selama penjurian maupun pasca-hackathon.
- Library `p/<ns>/svgchart` juga menjadi aset reusable yang berpotensi di-import proyek lain (mendukung syarat adopsi *Builder Retention Prize*).

## Consequences
- **Positive:** Tahan banting (tidak ada server API yang bisa crash saat juri menilai) dan membuktikan integrasi langsung Gno.land.
- **Negative:** Ada risiko perbedaan rendering Markdown/SVG antara `gnodev` lokal dan `gnoweb` di Onyx Testnet.
- **Mitigation:** Lakukan **Verification Spike Hari 1** untuk menguji syntax penyematan `<svg>` (inline atau data-URI / raw Markdown) di `gnoweb` versi Onyx, serta lengkapi semua input string dengan `EscapeXML()`.

## Revisit Trigger
- Jika jumlah ronde melebihi 50+ dengan riwayat ribuan transaksi pada fase mainnet, tambahkan indexer ringan read-only sebagai cache di atas ABCI RPC.
