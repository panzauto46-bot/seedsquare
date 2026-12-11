const ALLOWED_PATHS = new Set(["vm/qeval", "vm/qrender", "vm/qfile"]);
const NETWORK_RPCS = {
  mainnet: ["https://rpc.gno.land:443", "https://rpc.gno.land"],
  onyx: [
    "https://rpc.onyx.testnets.gno.land",
    "https://rpc.latest.testnets.gno.land:443",
  ],
};

export default async function handler(req, res) {
  const url = new URL(req.url || "/api/onyx-rpc", "https://seedsquare.vercel.app");
  const path = url.searchParams.get("path") || "";
  const data = url.searchParams.get("data") || "";
  const rawNet = url.searchParams.get("net") || "onyx";

  if (rawNet !== "mainnet" && rawNet !== "onyx") {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ ok: false, error: "Unsupported network parameter" }));
    return;
  }

  const net = rawNet;
  const endpoints = NETWORK_RPCS[net];

  if (!ALLOWED_PATHS.has(path) || !data || data.length > 1024) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify({ ok: false, error: "Invalid ABCI query path or data" }));
    return;
  }

  for (const rpc of endpoints) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const upstream = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "abci_query",
          params: { path, data },
        }),
        signal: controller.signal,
      });
      if (!upstream.ok) {
        continue;
      }
      const json = await upstream.json();
      const base = json?.result?.response?.ResponseBase;
      if (base && !base.Error && base.Data) {
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "public, s-maxage=15, stale-while-revalidate=600");
        res.end(JSON.stringify({ ok: true, data: base.Data, network: net }));
        return;
      }
    } catch {
      // Try next fallback endpoint
    } finally {
      clearTimeout(timer);
    }
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify({ ok: false, error: `Upstream ${net} RPC temporarily unavailable` }));
}
