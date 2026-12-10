import { useState } from "react";
import { ONYX_NETWORK } from "../config/network";
import { callRealmMethod } from "../wallet/adenaWallet";

interface CreateManagePageProps {
  walletAddress: string | null;
  onRefreshRounds: () => void;
}

export function CreateManagePage({ walletAddress, onRefreshRounds }: CreateManagePageProps) {
  const [roundTitle, setRoundTitle] = useState("Onyx Builders Round");
  const [roundDesc, setRoundDesc] = useState("Pairwise QF public goods round on Gno.land.");
  const [poolGnot, setPoolGnot] = useState("100");
  const [durationBlocks, setDurationBlocks] = useState("1000");

  const [regRoundId, setRegRoundId] = useState("1");
  const [projTitle, setProjTitle] = useState("");
  const [projSummary, setProjSummary] = useState("");
  const [projRepo, setProjRepo] = useState("https://github.com/");
  const [claimRoundId, setClaimRoundId] = useState("1");
  const [claimProjectId, setClaimProjectId] = useState("1");
  const [feedback, setFeedback] = useState<string | null>(null);

  const runAction = async (funcName: string, args: string[], sendUgnot = 0) => {
    if (!walletAddress) {
      setFeedback("Connect Adena Wallet first to broadcast transactions.");
      return;
    }
    try {
      const hash = await callRealmMethod({
        caller: walletAddress,
        realmPath: ONYX_NETWORK.seedsquareRealmPath,
        funcName,
        args,
        sendUgnot,
      });
      setFeedback(`${funcName} confirmed: ${hash}`);
      onRefreshRounds();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : `${funcName} failed.`);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#0F172A]">Round Organizer & Builder Portal</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Create matching rounds, register candidate projects, approve entries, and claim finalized payouts via pull-escrow.
        </p>
      </header>

      {feedback && (
        <div className="break-all rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-3 font-mono text-xs text-[#0F172A]">
          {feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
          <h2 className="text-base font-bold text-[#0F172A]">Create matching round</h2>
          <input value={roundTitle} onChange={(e) => setRoundTitle(e.target.value)} placeholder="Round title" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          <input value={roundDesc} onChange={(e) => setRoundDesc(e.target.value)} placeholder="Short description" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input value={poolGnot} onChange={(e) => setPoolGnot(e.target.value)} placeholder="Pool (GNOT)" className="rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
            <input value={durationBlocks} onChange={(e) => setDurationBlocks(e.target.value)} placeholder="Duration blocks" className="rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
          </div>
          <button
            type="button"
            onClick={() =>
              runAction(
                "CreateRound",
                [roundTitle, roundDesc, "1", durationBlocks, "5000", "10000000", "4000"],
                Math.round(Number(poolGnot) * 1_000_000)
              )
            }
            className="min-h-[40px] w-full rounded-lg bg-[#0E7C66] px-4 text-sm font-semibold text-white active:scale-[0.96]"
          >
            Create round
          </button>
        </section>

        <section className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
          <h2 className="text-base font-bold text-[#0F172A]">Register project</h2>
          <input value={regRoundId} onChange={(e) => setRegRoundId(e.target.value)} placeholder="Round ID" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
          <input value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="Project title (no Gno prefix)" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          <input value={projSummary} onChange={(e) => setProjSummary(e.target.value)} placeholder="One-line summary" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          <input value={projRepo} onChange={(e) => setProjRepo(e.target.value)} placeholder="Public repository URL" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm" />
          <button
            type="button"
            onClick={() =>
              runAction("RegisterProject", [regRoundId, walletAddress || "", projTitle, projSummary, projRepo])
            }
            className="min-h-[40px] w-full rounded-lg bg-[#0F172A] px-4 text-sm font-semibold text-white active:scale-[0.96]"
          >
            Register project
          </button>
        </section>
      </div>

      <section className="flex flex-wrap items-end gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
        <div>
          <label className="block text-xs font-medium text-[#64748B]">Round ID</label>
          <input value={claimRoundId} onChange={(e) => setClaimRoundId(e.target.value)} className="mt-1 w-28 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#64748B]">Project ID</label>
          <input value={claimProjectId} onChange={(e) => setClaimProjectId(e.target.value)} className="mt-1 w-28 rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm" />
        </div>
        <button
          type="button"
          onClick={() => runAction("ApproveProject", [claimRoundId, claimProjectId, "true"])}
          className="min-h-[40px] rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#0F172A] active:scale-[0.96]"
        >
          Approve project
        </button>
        <button
          type="button"
          onClick={() => runAction("ClaimPayout", [claimRoundId, claimProjectId])}
          className="min-h-[40px] rounded-lg bg-[#0E7C66] px-4 text-sm font-semibold text-white active:scale-[0.96]"
        >
          Claim grant
        </button>
        <button
          type="button"
          onClick={() => runAction("ClaimOrganizerRemainder", [claimRoundId])}
          className="min-h-[40px] rounded-lg border border-[#CBD5E1] px-4 text-sm font-semibold text-[#334155] active:scale-[0.96]"
        >
          Claim remainder
        </button>
      </section>
    </div>
  );
}
