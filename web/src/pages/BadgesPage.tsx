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
      setStatus("Connect your wallet first to mint an on-chain badge.");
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
          <h1 className="text-2xl font-bold text-[#09090B] sm:text-3xl">Proof Badges</h1>
          <p className="mt-1 text-sm text-[#52525B]">
            Give 1+ GNOT for Early Seed, 10+ GNOT for Tavern Patron, or win matching as a Funded Builder.
          </p>
        </div>
        <a
          href={buildGnowebUrl(ONYX_NETWORK.seedbadgeRealmPath)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold text-[#09090B]"
        >
          View gnoweb gallery
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <section className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5">
        <div>
          <label className="block text-xs font-medium text-[#71717A]">Round ID</label>
          <input value={roundId} onChange={(e) => setRoundId(e.target.value)} className="font-mono-num mt-1 w-24 rounded-xl border border-[#D4D4D8] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#71717A]">Project ID (builders)</label>
          <input value={projectId} onChange={(e) => setProjectId(e.target.value)} className="font-mono-num mt-1 w-28 rounded-xl border border-[#D4D4D8] px-3 py-2 text-sm" />
        </div>
        <button
          type="button"
          onClick={() => mintBadge("ClaimContributorBadge", [roundId])}
          className="min-h-[40px] rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white hover:bg-[#27272A] active:scale-[0.96]"
        >
          Claim supporter badge
        </button>
        <button
          type="button"
          onClick={() => mintBadge("ClaimBuilderBadge", [roundId, projectId])}
          className="min-h-[40px] rounded-full border border-[#09090B] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#09090B] hover:bg-[#F4F4F5] active:scale-[0.96]"
        >
          Claim builder badge
        </button>
      </section>

      {status && (
        <p className="font-mono-num break-all rounded-xl border border-[#D4D4D8] bg-[#FFFFFF] px-4 py-3 text-xs">{status}</p>
      )}

      {badges.length === 0 && (
        <p className="text-xs text-[#71717A]">
          Previewing sample badges below until you connect a wallet with minted Onyx badges.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((b) => (
          <BadgePreview key={`${b.id}-${b.tier}`} badge={b} />
        ))}
      </div>
    </div>
  );
}
