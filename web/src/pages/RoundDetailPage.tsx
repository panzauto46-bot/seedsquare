import { useMemo, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { computeAllocation, MODE_PAIRWISE_QF, MODE_STANDARD_QF } from "../domain/allocationEngine";
import type { RoundProject, RoundSnapshot } from "../domain/presets";
import { ProjectLeaderboard, type ProjectComparisonRow } from "../components/ProjectLeaderboard";
import { ContributeModal } from "../components/ContributeModal";
import { buildGnowebUrl, ONYX_NETWORK } from "../config/network";
import { formatGnotFromUgnot } from "../domain/formatGnot";

interface RoundDetailPageProps {
  round: RoundSnapshot;
  walletAddress: string | null;
  onBack: () => void;
  onContribute: (roundId: number, projectId: number, gnotAmount: number) => Promise<string>;
  onFinalize: (roundId: number) => Promise<string>;
}

export function RoundDetailPage({
  round,
  walletAddress,
  onBack,
  onContribute,
  onFinalize,
}: RoundDetailPageProps) {
  const [activeProject, setActiveProject] = useState<RoundProject | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [txNotice, setTxNotice] = useState<string | null>(null);

  const rows = useMemo<ProjectComparisonRow[]>(() => {
    const approvedIds = round.projects.filter((p) => p.approved).map((p) => BigInt(p.id));
    const inputs = round.contributions.map((c) => ({
      contributor: c.contributor,
      projectId: BigInt(c.projectId),
      amount: BigInt(c.amount),
      blockHeight: BigInt(c.blockHeight),
    }));
    const baseCfg = {
      matchingPool: BigInt(round.matchingPool),
      startBlock: BigInt(round.startBlock),
      endBlock: BigInt(round.endBlock),
      convictionMaxBPS: BigInt(round.convictionMaxBPS),
      pairwiseM: BigInt(Math.max(1, round.pairwiseM)),
      maxCapBPS: BigInt(round.maxCapBPS),
    };
    const std = computeAllocation({ ...baseCfg, mode: MODE_STANDARD_QF }, approvedIds, inputs);
    const pw = computeAllocation({ ...baseCfg, mode: MODE_PAIRWISE_QF }, approvedIds, inputs);

    return round.projects.map((p) => {
      const pid = BigInt(p.id);
      const stdMatch = std.results.find((r) => r.projectId === pid)?.matchedAmount ?? 0n;
      const pwMatch =
        round.status === "Open"
          ? pw.results.find((r) => r.projectId === pid)?.matchedAmount ?? 0n
          : BigInt(p.matchedAmount);
      return { project: p, standardMatchedUgnot: stdMatch, pairwiseMatchedUgnot: pwMatch };
    });
  }, [round]);

  const canFinalize = round.status === "Open" && round.currentBlock > round.endBlock;

  const handleFinalize = async () => {
    try {
      const hash = await onFinalize(round.id);
      setTxNotice(`Round finalized: ${hash}`);
    } catch (err) {
      setTxNotice(err instanceof Error ? err.message : "Finalize failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to rounds
        </button>

        <a
          href={buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath, `round/${round.id}`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#F9FAFB]"
        >
          View on-chain gnoweb SVG
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <section className="rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">{round.title}</h1>
            <p className="mt-1.5 text-sm text-[#4B5563]">{round.description}</p>
          </div>
          {canFinalize && (
            <button
              type="button"
              onClick={handleFinalize}
              className="min-h-[40px] rounded-full bg-[#111827] px-5 text-sm font-semibold text-white active:scale-[0.96]"
            >
              Finalize round
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E5E7EB] pt-5 sm:grid-cols-4">
          <div>
            <span className="text-xs text-[#6B7280]">Matching pool</span>
            <div className="font-mono-num mt-0.5 text-base font-bold text-[#111827]">
              {formatGnotFromUgnot(round.matchingPool, 0)} GNOT
            </div>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Round blocks</span>
            <div className="font-mono-num mt-0.5 text-base font-bold text-[#111827]">
              {round.startBlock.toLocaleString()}–{round.endBlock.toLocaleString()}
            </div>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Early supporter bonus</span>
            <div className="font-mono-num mt-0.5 text-base font-bold text-[#0E7C66]">
              Up to +{round.convictionMaxBPS / 100}%
            </div>
          </div>
          <div>
            <span className="text-xs text-[#6B7280]">Status</span>
            <div className="mt-0.5 text-base font-bold text-[#111827]">{round.status}</div>
          </div>
        </div>

        {txNotice && (
          <p className="font-mono-num mt-4 break-all rounded-xl bg-[#F3F4F6] px-4 py-2.5 text-xs">{txNotice}</p>
        )}
      </section>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#111827]">Projects in this round</h2>
        <button
          type="button"
          onClick={() => setShowComparison((v) => !v)}
          className="min-h-[34px] rounded-full border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
        >
          {showComparison ? "Hide Standard QF column" : "Compare with Standard QF"}
        </button>
      </div>

      <ProjectLeaderboard
        rows={rows}
        roundStatus={round.status}
        showComparison={showComparison}
        onFundProject={setActiveProject}
      />

      <ContributeModal
        roundId={round.id}
        project={activeProject}
        walletAddress={walletAddress}
        onClose={() => setActiveProject(null)}
        onSubmit={onContribute}
      />
    </div>
  );
}
