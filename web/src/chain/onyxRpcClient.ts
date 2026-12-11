import { MAINNET_NETWORK, ONYX_NETWORK } from "../config/network";
import { PREVIEW_ROUND_SNAPSHOT, type RoundSnapshot } from "../domain/presets";

export type ChainNetwork = "mainnet" | "onyx";

export interface BadgeRecord {
  id: number;
  roundId: number;
  projectId: number;
  owner: string;
  tier: string;
  roundTitle: string;
  amountDisplay: string;
}

export interface ChainLoadResult {
  source: ChainNetwork | "preview";
  rounds: RoundSnapshot[];
  errorNote?: string;
}

function encodeBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function parseGnoStringResult(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^\(("[\s\S]*")\s+string\)$/);
  if (!match) {
    throw new Error(`Unexpected Gno qeval string output: ${trimmed}`);
  }
  return JSON.parse(match[1]) as string;
}

function parseGnoUintResult(raw: string): number {
  const trimmed = raw.trim();
  const match = trimmed.match(/^\((\d+)\s+uint64\)$/);
  if (!match) {
    throw new Error(`Unexpected Gno qeval uint64 output: ${trimmed}`);
  }
  return Number(match[1]);
}

async function abciQuery(path: string, queryData: string, net: ChainNetwork = "onyx"): Promise<string> {
  const b64Query = encodeBase64(queryData);

  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    const proxyRes = await fetch(
      `/api/onyx-rpc?net=${net}&path=${encodeURIComponent(path)}&data=${encodeURIComponent(b64Query)}`
    );
    if (!proxyRes.ok) {
      throw new Error(`RPC proxy HTTP ${proxyRes.status}`);
    }
    const proxyJson = (await proxyRes.json()) as {
      ok?: boolean;
      data?: string;
      error?: string;
    };
    if (!proxyJson.ok || !proxyJson.data) {
      throw new Error(proxyJson.error ?? `${net} RPC temporarily unavailable`);
    }
    return decodeBase64(proxyJson.data);
  }

  const endpoints =
    net === "mainnet"
      ? [MAINNET_NETWORK.rpcUrl]
      : [ONYX_NETWORK.rpcUrl, ONYX_NETWORK.fallbackRpcUrl];
  let lastErr: unknown = null;

  for (const rpc of endpoints) {
    try {
      const res = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "abci_query",
          params: { path, data: b64Query },
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        result?: { response?: { ResponseBase?: { Data?: string; Error?: unknown } } };
      };
      const base = json.result?.response?.ResponseBase;
      if (!base || base.Error || !base.Data) {
        throw new Error("Empty or error ABCI response");
      }
      return decodeBase64(base.Data);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(`${net} RPC query failed`);
}

export async function queryQevalString(expr: string, net: ChainNetwork = "onyx"): Promise<string> {
  const raw = await abciQuery("vm/qeval", expr, net);
  return parseGnoStringResult(raw);
}

export async function queryQevalUint(expr: string, net: ChainNetwork = "onyx"): Promise<number> {
  const raw = await abciQuery("vm/qeval", expr, net);
  return parseGnoUintResult(raw);
}

async function fetchRoundsFromNetwork(net: ChainNetwork): Promise<RoundSnapshot[]> {
  const realmPath =
    net === "mainnet" ? MAINNET_NETWORK.seedsquareRealmPath : ONYX_NETWORK.seedsquareRealmPath;
  const count = await queryQevalUint(`${realmPath}.GetRoundCount()`, net);
  if (count === 0) {
    return [];
  }
  const rounds: RoundSnapshot[] = [];
  for (let id = count; id >= 1; id--) {
    const jsonStr = await queryQevalString(`${realmPath}.GetRoundJSON(${id})`, net);
    rounds.push(JSON.parse(jsonStr) as RoundSnapshot);
  }
  return rounds;
}

export async function fetchAllRounds(): Promise<ChainLoadResult> {
  try {
    const mainnetRounds = await fetchRoundsFromNetwork("mainnet");
    if (mainnetRounds.length > 0) {
      return { source: "mainnet", rounds: mainnetRounds };
    }
  } catch {
    // Fall back to Onyx Testnet while mainnet realm is inert or unseeded
  }

  try {
    const onyxRounds = await fetchRoundsFromNetwork("onyx");
    return { source: "onyx", rounds: onyxRounds };
  } catch (err) {
    return {
      source: "preview",
      rounds: [PREVIEW_ROUND_SNAPSHOT],
      errorNote: err instanceof Error ? err.message : "Using local preview round",
    };
  }
}

export async function fetchBadgesByOwner(owner: string): Promise<BadgeRecord[]> {
  if (!owner) {
    return [];
  }
  const safeAddr = owner.replace(/[^a-zA-Z0-9]/g, "");
  try {
    const mainnetJson = await queryQevalString(
      `${MAINNET_NETWORK.seedbadgeRealmPath}.GetBadgesByOwnerJSON("${safeAddr}")`,
      "mainnet"
    );
    const mainnetBadges = JSON.parse(mainnetJson) as BadgeRecord[];
    if (mainnetBadges.length > 0) {
      return mainnetBadges;
    }
  } catch {
    // Fall back to Onyx Testnet badges
  }

  try {
    const onyxJson = await queryQevalString(
      `${ONYX_NETWORK.seedbadgeRealmPath}.GetBadgesByOwnerJSON("${safeAddr}")`,
      "onyx"
    );
    return JSON.parse(onyxJson) as BadgeRecord[];
  } catch {
    return [];
  }
}
