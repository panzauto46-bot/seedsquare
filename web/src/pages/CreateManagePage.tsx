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
        <h1 className="text-2xl font-bold text-[#09090B] sm:text-3xl">Launch or Manage</h1>
        <p className="mt-1 text-sm text-[#52525B]">
          Submit your project for matching, start a new funding round, or claim finalized payouts.
        </p>
      </div>

      <div className="inline-flex rounded-full border border-[#E4E4E7] bg-[#FFFFFF] p-1">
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
              tab === id ? "bg-[#09090B] text-white" : "text-[#52525B] hover:text-[#09090B]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="font-mono-num break-all rounded-xl border border-[#D4D4D8] bg-[#FFFFFF] px-4 py-3 text-xs text-[#09090B]">
          {feedback}
        </div>
      )}

      {tab === "submit" && (
        <section className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#09090B]">Submit your project</h2>
          <label className="block text-xs font-medium text-[#3F3F46]">
            Round ID
            <input value={regRoundId} onChange={(e) => setRegRoundId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#3F3F46]">
            Project name (without &quot;Gno&quot; prefix)
            <input value={projTitle} onChange={(e) => setProjTitle(e.target.value)} placeholder="e.g. Open Indexer Kit" className="mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#3F3F46]">
            One-line pitch
            <input value={projSummary} onChange={(e) => setProjSummary(e.target.value)} placeholder="What does it solve for users?" className="mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#3F3F46]">
            Public repository
            <input value={projRepo} onChange={(e) => setProjRepo(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <button
            type="button"
            onClick={() => runAction("RegisterProject", [regRoundId, walletAddress || "", projTitle, projSummary, projRepo])}
            className="min-h-[42px] w-full rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white hover:bg-[#27272A] active:scale-[0.96]"
          >
            Submit project
          </button>
        </section>
      )}

      {tab === "create" && (
        <section className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#09090B]">Start a new funding round</h2>
          <label className="block text-xs font-medium text-[#3F3F46]">
            Round title
            <input value={roundTitle} onChange={(e) => setRoundTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <label className="block text-xs font-medium text-[#3F3F46]">
            Description
            <input value={roundDesc} onChange={(e) => setRoundDesc(e.target.value)} className="mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-[#3F3F46]">
              Matching pool (GNOT)
              <input value={poolGnot} onChange={(e) => setPoolGnot(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#3F3F46]">
              Duration (blocks)
              <input value={durationBlocks} onChange={(e) => setDurationBlocks(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
            </label>
          </div>
          <button
            type="button"
            onClick={() => runAction("CreateRound", [roundTitle, roundDesc, "1", durationBlocks, "5000", "10000000", "4000"], Math.round(Number(poolGnot) * 1_000_000))}
            className="min-h-[42px] w-full rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white hover:bg-[#27272A] active:scale-[0.96]"
          >
            Create matching round
          </button>
        </section>
      )}

      {tab === "claims" && (
        <section className="space-y-4 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
          <h2 className="text-lg font-bold text-[#09090B]">Approve projects or claim payouts</h2>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-[#3F3F46]">
              Round ID
              <input value={claimRoundId} onChange={(e) => setClaimRoundId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
            </label>
            <label className="block text-xs font-medium text-[#3F3F46]">
              Project ID
              <input value={claimProjectId} onChange={(e) => setClaimProjectId(e.target.value)} className="font-mono-num mt-1 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm" />
            </label>
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={() => runAction("ApproveProject", [claimRoundId, claimProjectId, "true"])} className="min-h-[40px] rounded-full border border-[#D4D4D8] px-4 text-sm font-semibold text-[#09090B] active:scale-[0.96]">
              Approve project
            </button>
            <button type="button" onClick={() => runAction("ClaimPayout", [claimRoundId, claimProjectId])} className="min-h-[40px] rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white hover:bg-[#27272A] active:scale-[0.96]">
              Claim grant
            </button>
            <button type="button" onClick={() => runAction("ClaimOrganizerRemainder", [claimRoundId])} className="min-h-[40px] rounded-full border border-[#D4D4D8] px-4 text-sm font-semibold text-[#3F3F46] active:scale-[0.96]">
              Claim remainder
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
