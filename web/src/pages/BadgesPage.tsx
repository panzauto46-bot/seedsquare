import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { fetchBadgesByOwner, type BadgeRecord } from "../chain/onyxRpcClient";
import { callRealmMethod } from "../wallet/adenaWallet";
import { buildGnowebUrl, ONYX_NETWORK } from "../config/network";
import { BadgePreview } from "../components/BadgePreview";

interface BadgesPageProps {
  walletAddress: string | null;
}

const SAMPLE_BADGES: BadgeRecord[] = [
  {
    id: 1,
    roundId: 1,
    projectId: 0,
    owner: "g1crowd1...demo",
    tier: "Tavern Patron",
    roundTitle: "SeedSquare Onyx Pilot Round",
    amountDisplay: "10.0 GNOT",
  },
  {
    id: 2,
    roundId: 1,
    projectId: 2,
    owner: "g1builder_crowd...demo",
    tier: "Funded Builder",
    roundTitle: "SeedSquare Onyx Pilot Round",
    amountDisplay: "Project #2",
  },
];

export function BadgesPage({ walletAddress }: BadgesPageProps) {
  const [badges, setBadges] = useState<BadgeRecord[]>([]);
  const [roundId, setRoundId] = useState("1");
  const [projectId, setProjectId] = useState("2");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) {
      setBadges([]);
      return;
    }
    fetchBadgesByOwner(walletAddress).then(setBadges);
  }, [walletAddress]);

  const mintBadge = async (funcName: "ClaimContributorBadge" | "ClaimBuilderBadge", args: string[]) => {
    if (!walletAddress) {
      setStatus("Connect Adena Wallet to claim on-chain badges.");
      return;
    }
    try {
      const hash = await callRealmMethod({
        caller: walletAddress,
        realmPath: ONYX_NETWORK.seedbadgeRealmPath,
        funcName,
        args,
      });
      setStatus(`Badge minted: ${hash}`);
      const refreshed = await fetchBadgesByOwner(walletAddress);
      setBadges(refreshed);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Badge claim failed.");
    }
  };

  const displayed = badges.length > 0 ? badges : SAMPLE_BADGES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Cross-Realm Proof Badges (SeedBadge)</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Verified cross-realm against seedsquare state and rendered as on-chain SVG cards via svgchart.
          </p>
        </div>
        <a
          href={buildGnowebUrl(ONYX_NETWORK.seedbadgeRealmPath)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0F172A]"
        >
          View gnoweb gallery
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <section className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
        <div>
          <label className="block text-xs font-medium text-[#64748B]">Round ID</label>
          <input value={roundId} onChange={(e) => setRoundId(e.target.value)} className="mt-1 w-24 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#64748B]">Project ID (builder)</label>
          <input value={projectId} onChange={(e) => setProjectId(e.target.value)} className="mt-1 w-28 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
        </div>
        <button
          type="button"
          onClick={() => mintBadge("ClaimContributorBadge", [roundId])}
          className="min-h-[40px] rounded-lg bg-[#0E7C66] px-4 text-sm font-semibold text-white active:scale-[0.96]"
        >
          Mint contributor badge
        </button>
        <button
          type="button"
          onClick={() => mintBadge("ClaimBuilderBadge", [roundId, projectId])}
          className="min-h-[40px] rounded-lg bg-[#0F172A] px-4 text-sm font-semibold text-white active:scale-[0.96]"
        >
          Mint builder badge
        </button>
      </section>

      {status && (
        <p className="break-all rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-3 font-mono text-xs">{status}</p>
      )}

      {badges.length === 0 && (
        <p className="text-xs text-[#64748B]">
          Showing sample badge previews below until an Adena address with minted Onyx badges is connected.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((b) => (
          <BadgePreview key={`${b.id}-${b.tier}`} badge={b} />
        ))}
      </div>
    </div>
  );
}
