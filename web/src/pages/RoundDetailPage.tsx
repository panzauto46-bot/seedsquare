import { useMemo, useState } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { computeAllocation, MODE_PAIRWISE_QF, MODE_STANDARD_QF } from "../domain/allocationEngine";
import type { RoundProject, RoundSnapshot } from "../domain/presets";
import { ProjectLeaderboard, type ProjectComparisonRow } from "../components/ProjectLeaderboard";
import { buildGnowebUrl, ONYX_NETWORK } from "../config/network";
import { formatGnotFromUgnot } from "../domain/formatGnot";
import { CopyForAgentButton } from "../components/CopyForAgentButton";

interface RoundDetailPageProps {
  round: RoundSnapshot;
  walletAddress: string | null;
  onContribute: (roundId: number, projectId: number, gnotAmount: number) => Promise<string>;
  onFinalize: (roundId: number) => Promise<string>;
}

const QUICK_AMOUNTS = ["1", "5", "10", "25"];

export function RoundDetailPage({
  round,
  walletAddress,
  onContribute,
  onFinalize,
}: RoundDetailPageProps) {
  const [selectedProject, setSelectedProject] = useState<RoundProject | null>(null);
  const [gnotAmount, setGnotAmount] = useState("10");
  const [busy, setBusy] = useState(false);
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

  const handleSend = async () => {
    if (!selectedProject) {
      return;
    }
    const parsed = Number(gnotAmount);
    if (!Number.isFinite(parsed) || parsed < 0.1) {
      setTxNotice("Minimum contribution is 0.1 GNOT.");
      return;
    }
    setBusy(true);
    setTxNotice(null);
    try {
      const hash = await onContribute(round.id, selectedProject.id, parsed);
      setTxNotice(`Confirmed: ${hash}`);
    } catch (err) {
      setTxNotice(err instanceof Error ? err.message : "Transaction failed.");
    } finally {
      setBusy(false);
    }
  };

  if (selectedProject) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => {
            setSelectedProject(null);
            setTxNotice(null);
          }}
          className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#09090B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to project list
        </button>

        <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-5">
          <h3 className="text-base font-bold text-[#09090B]">Support {selectedProject.title}</h3>
          <p className="mt-1 text-xs text-[#52525B]">{selectedProject.summary}</p>

          <div className="mt-4 flex gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setGnotAmount(amt)}
                className={`font-mono-num flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors ${
                  gnotAmount === amt
                    ? "border-[#09090B] bg-[#09090B] text-white"
                    : "border-[#E4E4E7] bg-[#FFFFFF] text-[#3F3F46] hover:bg-[#F4F4F5]"
                }`}
              >
                {amt} GNOT
              </button>
            ))}
          </div>

          <label className="mt-4 block text-xs font-medium text-[#3F3F46]">
            Custom amount (GNOT)
            <input
              type="number"
              min="0.1"
              step="0.5"
              value={gnotAmount}
              onChange={(e) => setGnotAmount(e.target.value)}
              className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#09090B]"
            />
          </label>

          {!walletAddress && (
            <p className="mt-3 rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#52525B]">
              Connect your wallet in the top bar first to send a transaction.
            </p>
          )}
          {txNotice && (
            <p className="font-mono-num mt-3 break-all rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#09090B]">
              {txNotice}
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              disabled={busy || !walletAddress}
              onClick={handleSend}
              className="min-h-[40px] rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96] disabled:opacity-40"
            >
              {busy ? "Confirming..." : `Send ${gnotAmount} GNOT`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Pool: <strong className="font-mono-num text-[#09090B]">{formatGnotFromUgnot(round.matchingPool, 0)} GNOT</strong>
          </span>
          <span>
            Blocks: <strong className="font-mono-num text-[#09090B]">{round.startBlock.toLocaleString()}–{round.endBlock.toLocaleString()}</strong>
          </span>
          <span>
            Early bonus: <strong className="font-mono-num text-[#09090B]">+{round.convictionMaxBPS / 100}%</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyForAgentButton round={round} compact align="right" direction="down" />
          <button
            type="button"
            onClick={() => setShowComparison((v) => !v)}
            className="min-h-[30px] rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-3 font-medium text-[#52525B] hover:text-[#09090B]"
          >
            {showComparison ? "Hide Standard QF" : "Compare Standard QF"}
          </button>
          <a
            href={buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath, `round/${round.id}`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-3 font-semibold text-[#09090B] hover:bg-[#F4F4F5]"
          >
            gnoweb SVG
            <ExternalLink className="h-3 w-3" />
          </a>
          {canFinalize && (
            <button
              type="button"
              onClick={handleFinalize}
              className="min-h-[30px] rounded-full bg-[#09090B] px-3 font-semibold text-white active:scale-[0.96]"
            >
              Finalize
            </button>
          )}
        </div>
      </div>

      {txNotice && (
        <p className="font-mono-num break-all rounded-xl bg-[#F4F4F5] px-4 py-2 text-xs">{txNotice}</p>
      )}

      <ProjectLeaderboard
        rows={rows}
        roundStatus={round.status}
        showComparison={showComparison}
        onFundProject={(proj) => {
          setTxNotice(null);
          setSelectedProject(proj);
        }}
      />
    </div>
  );
}
