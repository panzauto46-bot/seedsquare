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
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to rounds
        </button>

        <a
          href={buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath, `round/${round.id}`)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          Open on-chain gnoweb SVG
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{round.title}</h1>
            <p className="mt-1 text-sm text-[#475569]">{round.description}</p>
          </div>
          {canFinalize && (
            <button
              type="button"
              onClick={handleFinalize}
              className="min-h-[40px] rounded-lg bg-[#0F172A] px-4 text-sm font-semibold text-white active:scale-[0.96]"
            >
              Finalize round
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <span className="text-xs text-[#64748B]">Matching pool</span>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums">
              {formatGnotFromUgnot(round.matchingPool, 0)} GNOT
            </div>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <span className="text-xs text-[#64748B]">Block window</span>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums">
              {round.startBlock.toLocaleString()}–{round.endBlock.toLocaleString()}
            </div>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <span className="text-xs text-[#64748B]">Pairwise parameter M</span>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums">
              {formatGnotFromUgnot(round.pairwiseM, 0)} GNOT
            </div>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <span className="text-xs text-[#64748B]">Conviction max bonus</span>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums">
              +{round.convictionMaxBPS / 100}%
            </div>
          </div>
        </div>
        {txNotice && (
          <p className="mt-3 break-all rounded-lg bg-[#F1F5F9] px-3 py-2 font-mono text-xs">{txNotice}</p>
        )}
      </section>

      <ProjectLeaderboard rows={rows} roundStatus={round.status} onFundProject={setActiveProject} />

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
