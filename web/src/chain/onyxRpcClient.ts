import { ONYX_NETWORK } from "../config/network";
import { PREVIEW_ROUND_SNAPSHOT, type RoundSnapshot } from "../domain/presets";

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
  source: "onyx" | "preview";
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

async function abciQuery(path: string, queryData: string): Promise<string> {
  const b64Query = encodeBase64(queryData);

  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    const proxyRes = await fetch(
      `/api/onyx-rpc?path=${encodeURIComponent(path)}&data=${encodeURIComponent(b64Query)}`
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
      throw new Error(proxyJson.error ?? "Onyx RPC temporarily unavailable");
    }
    return decodeBase64(proxyJson.data);
  }

  const endpoints = [ONYX_NETWORK.rpcUrl, ONYX_NETWORK.fallbackRpcUrl];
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
  throw lastErr instanceof Error ? lastErr : new Error("Onyx RPC query failed");
}

export async function queryQevalString(expr: string): Promise<string> {
  const raw = await abciQuery("vm/qeval", expr);
  return parseGnoStringResult(raw);
}

export async function queryQevalUint(expr: string): Promise<number> {
  const raw = await abciQuery("vm/qeval", expr);
  return parseGnoUintResult(raw);
}

export async function fetchAllRounds(): Promise<ChainLoadResult> {
  try {
    const count = await queryQevalUint(`${ONYX_NETWORK.seedsquareRealmPath}.GetRoundCount()`);
    if (count === 0) {
      return {
        source: "onyx",
        rounds: [],
      };
    }
    const rounds: RoundSnapshot[] = [];
    for (let id = count; id >= 1; id--) {
      const jsonStr = await queryQevalString(
        `${ONYX_NETWORK.seedsquareRealmPath}.GetRoundJSON(${id})`
      );
      rounds.push(JSON.parse(jsonStr) as RoundSnapshot);
    }
    return { source: "onyx", rounds };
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
  try {
    const safeAddr = owner.replace(/[^a-zA-Z0-9]/g, "");
    const jsonStr = await queryQevalString(
      `${ONYX_NETWORK.seedbadgeRealmPath}.GetBadgesByOwnerJSON("${safeAddr}")`
    );
    return JSON.parse(jsonStr) as BadgeRecord[];
  } catch {
    return [];
  }
}
