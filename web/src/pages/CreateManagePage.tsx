import { useState } from "react";
import { ONYX_NETWORK } from "../config/network";
import { callRealmMethod } from "../wallet/adenaWallet";

interface CreateManagePageProps {
  walletAddress: string | null;
  onRefreshRounds: () => void;
}

type ManageTab = "submit" | "create" | "claims";

export function CreateManagePage({ walletAddress, onRefreshRounds }: CreateManagePageProps) {
  const [tab, setTab] = useState<ManageTab>("submit");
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
      setFeedback("Connect your wallet in the top bar first.");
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
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">Launch or Manage</h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Submit your project for matching, start a new funding round, or claim finalized payouts.
        </p>
      </div>

      <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#FFFFFF] p-1">
        {(
          [
            ["submit", "Submit project"],
            ["create", "Start a round"],
            ["claims", "Approvals & claims"],
          ] as Array<[ManageTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition-colors duration-150 ${
              tab === id ? "bg-[#111827] text-white" : "text-[#4B5563] hover:text-[#111827]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="font-mono-num break-all rounded-xl border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 text-xs text-[#111827]">
          {feedback}
        </div>
      )}

      {tab === "submit" && (
        <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#111827]">Submit your project</h2>
          <label className="block text-xs font-medium text-[#374151]">
            Round ID
            <input value={regRoundId} onChange={(e) => setRegRoundId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#374151]">
            Project name (without &quot;Gno&quot; prefix)
            <input value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="e.g. Open Indexer Kit" className="mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#374151]">
            One-line pitch
            <input value={projSummary} onChange={(e) => setProjSummary(e.target.value)} placeholder="What does it solve for users?" className="mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#374151]">
            Public repository
            <input value={projRepo} onChange={(e) => setProjRepo(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <button
            type="button"
            onClick={() => runAction("RegisterProject", [regRoundId, walletAddress || "", projTitle, projSummary, projRepo])}
            className="min-h-[42px] w-full rounded-full bg-[#0E7C66] px-5 text-sm font-semibold text-white active:scale-[0.96]"
          >
            Submit project
          </button>
        </section>
      )}

      {tab === "create" && (
        <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#111827]">Start a new funding round</h2>
          <label className="block text-xs font-medium text-[#374151]">
            Round title
            <input value={roundTitle} onChange={(e) => setRoundTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#374151]">
            Description
            <input value={roundDesc} onChange={(e) => setRoundDesc(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-[#374151]">
              Matching pool (GNOT)
              <input value={poolGnot} onChange={(e) => setPoolGnot(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#374151]">
              Duration (blocks)
              <input value={durationBlocks} onChange={(e) => setDurationBlocks(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
            </label>
          </div>
          <button
            type="button"
            onClick={() => runAction("CreateRound", [roundTitle, roundDesc, "1", durationBlocks, "5000", "10000000", "4000"], Math.round(Number(poolGnot) * 1_000_000))}
            className="min-h-[42px] w-full rounded-full bg-[#111827] px-5 text-sm font-semibold text-white active:scale-[0.96]"
          >
            Create matching round
          </button>
        </section>
      )}

      {tab === "claims" && (
        <section className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#111827]">Approve projects or claim payouts</h2>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-[#374151]">
              Round ID
              <input value={claimRoundId} onChange={(e) => setClaimRoundId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#374151]">
              Project ID
              <input value={claimProjectId} onChange={(e) => setClaimProjectId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm" />
            </label>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={() => runAction("ApproveProject", [claimRoundId, claimProjectId, "true"])} className="min-h-[40px] rounded-full border border-[#D1D5DB] px-4 text-sm font-semibold text-[#111827] active:scale-[0.96]">
              Approve project
            </button>
            <button type="button" onClick={() => runAction("ClaimPayout", [claimRoundId, claimProjectId])} className="min-h-[40px] rounded-full bg-[#0E7C66] px-5 text-sm font-semibold text-white active:scale-[0.96]">
              Claim grant
            </button>
            <button type="button" onClick={() => runAction("ClaimOrganizerRemainder", [claimRoundId])} className="min-h-[40px] rounded-full border border-[#D1D5DB] px-4 text-sm font-semibold text-[#374151] active:scale-[0.96]">
              Claim remainder
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
