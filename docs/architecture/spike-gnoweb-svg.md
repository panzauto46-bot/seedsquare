# Verification Spike: Gno.land v0.9 / Onyx Toolchain, Realm APIs & `gnoweb` SVG Rendering

**Date:** 2026-12-11  
**Source Inspected:** `D:\tmp\gno-src` (`gnolang/gno`)

---

## 1. Local Workspace & `gno test` Resolution
- **Go Toolchain:** Portable `go1.27.5 windows/amd64` at `D:\tmp\go\bin\go.exe`.
- **Workspace Marker:** Placing an empty `gnowork.toml` at `D:\seedsquare\contracts\gnowork.toml` enables `discoverPkgsForLocalDeps` (`gnovm/pkg/packages/load.go`) to discover all four sibling modules (`contracts/p/qfmath`, `contracts/p/svgchart`, `contracts/r/seedsquare`, `contracts/r/seedbadge`) automatically by their `gnomod.toml` module paths.
- **Root Directory:** Passing `$env:GNOROOT = "D:\tmp\gno-src"` (or `-root-dir D:\tmp\gno-src`) allows ecosystem packages (`gno.land/p/nt/avl/v0`, `gno.land/p/nt/testutils/v0`, `gno.land/p/nt/uassert/v0`, `gno.land/p/moul/txlink/v0`) to resolve locally without network fetches.
- **`gnomod.toml` Format:**
  ```toml
  module = "gno.land/p/seedsquare/qfmath"
  gno = "0.9"
  ```

## 2. `gnoweb` SVG Embedding Rules
Verified directly in `gno.land/pkg/gnoweb/markdown/ext_imgvalidator.go` (`AllowSvgDataImage`) and `examples/gno.land/p/nt/svg/v0/svg.gno`:
- `gnoweb` explicitly permits `data:image/svg+xml` image URIs while blocking arbitrary raster `data:` URIs.
- The canonical pattern used by `gno.land/p/nt/svg/v0` is:
  ```go
  base64SVG := base64.StdEncoding.EncodeToString([]byte(svgXML))
  markdown := "![alt](data:image/svg+xml;base64," + base64SVG + ")"
  ```
- **Decision:** `p/seedsquare/svgchart` will generate clean SVG markup with mandatory `EscapeXML()` on all dynamic text, and provide `FormatMarkdownEmbed(alt, svg string) string` using `encoding/base64` (`data:image/svg+xml;base64,...`).

## 3. Verified Gno v0.9 / Onyx Realm & Testing APIs
Verified directly in `examples/gno.land/r/demo/disperse`, `r/demo/defi/atomicswap`, `gnovm/stdlibs/chain/banker`, `gnovm/stdlibs/chain/runtime`, and `gnovm/tests/stdlibs/testing`:
- **Crossing Entrypoints:** `func Foo(cur realm, ...)` with `cur.Previous().IsUserCall()`, `cur.Previous().Address()`, `cur.Address()`, and `cross(cur)` when calling crossing functions from tests or cross-realm.
- **Inbound Native Coins:** `chain/runtime/unsafe` (`unsafe.OriginSend()`) combined with EOA guard (`if !cur.Previous().IsUserCall() { panic(...) }`) or `banker.NewBanker(banker.BankerTypeOriginSend, cur)`.
- **Outbound Native Payouts:** `banker.NewBanker(banker.BankerTypeRealmSend, cur)` -> `SendCoins(cur.Address(), to, chain.NewCoins(chain.NewCoin("ugnot", amount)))`.
- **Chain Height:** `chain/runtime` -> `runtime.ChainHeight()`.
- **Transaction Links in `Render()`:** `gno.land/p/moul/txlink/v0` (`txlink.NewLink("Fn").AddArgs(...).SetSend(...).URL()`).
- **Test Harness:** `func TestX(cur realm, t *testing.T)` using `testing.SetRealm(testing.NewUserRealm(addr))`, `testing.SetOriginSend(coins)`, `testing.SetHeight(h)`, `testing.SkipHeights(n)`, `testing.IssueCoins(pkgAddr, coins)`, `gno.land/p/nt/testutils/v0`, and `gno.land/p/nt/uassert/v0`.
