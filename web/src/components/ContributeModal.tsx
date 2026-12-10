import { useState } from "react";
import { X } from "lucide-react";
import type { RoundProject } from "../domain/presets";

interface ContributeModalProps {
  roundId: number;
  project: RoundProject | null;
  walletAddress: string | null;
  onClose: () => void;
  onSubmit: (roundId: number, projectId: number, gnotAmount: number) => Promise<string>;
}

export function ContributeModal({ roundId, project, walletAddress, onClose, onSubmit }: ContributeModalProps) {
  const [gnotAmount, setGnotAmount] = useState("10");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!project) {
    return null;
  }

  const handleConfirm = async () => {
    const parsed = Number(gnotAmount);
    if (!Number.isFinite(parsed) || parsed < 0.1) {
      setStatusMsg("Minimum contribution is 0.1 GNOT (100,000 ugnot).");
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const txHash = await onSubmit(roundId, project.id, parsed);
      setStatusMsg(`Confirmed tx: ${txHash}`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Transaction failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fund ${project.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">Fund {project.title}</h3>
            <p className="mt-1 text-xs text-[#64748B]">Round #{roundId} — direct ugnot escrow + Pairwise matching</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mt-5 block text-sm font-medium text-[#334155]">
          Contribution amount (GNOT)
          <input
            type="number"
            min="0.1"
            step="0.5"
            value={gnotAmount}
            onChange={(e) => setGnotAmount(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] px-3 py-2 font-mono text-sm tabular-nums text-[#0F172A] focus:border-[#0E7C66] focus:outline-none"
          />
        </label>

        {!walletAddress && (
          <p className="mt-3 rounded-lg bg-[#FFFBEB] px-3 py-2 text-xs text-[#92400E]">
            Connect Adena Wallet in the top bar before broadcasting.
          </p>
        )}
        {statusMsg && (
          <p className="mt-3 break-all rounded-lg bg-[#F1F5F9] px-3 py-2 font-mono text-xs text-[#0F172A]">
            {statusMsg}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-lg border border-[#CBD5E1] px-4 text-sm font-medium text-[#334155]">
            Close
          </button>
          <button
            type="button"
            disabled={busy || !walletAddress}
            onClick={handleConfirm}
            className="min-h-[40px] rounded-lg bg-[#0E7C66] px-4 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96] disabled:opacity-50"
          >
            {busy ? "Signing..." : "Send contribution"}
          </button>
        </div>
      </div>
    </div>
  );
}
