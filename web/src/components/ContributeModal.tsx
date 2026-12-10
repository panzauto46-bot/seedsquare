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

const QUICK_AMOUNTS = ["1", "5", "10", "25"];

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
      setStatusMsg("Minimum contribution is 0.1 GNOT.");
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      const txHash = await onSubmit(roundId, project.id, parsed);
      setStatusMsg(`Confirmed: ${txHash}`);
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
      aria-label={`Support ${project.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#111827]">Support {project.title}</h3>
            <p className="mt-1 text-xs text-[#6B7280]">Your gift goes directly to the project and unlocks pool matching.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[#6B7280] hover:bg-[#F3F4F6]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex gap-2">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setGnotAmount(amt)}
              className={`font-mono-num flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors duration-150 ${
                gnotAmount === amt
                  ? "border-[#0E7C66] bg-[#ECFDF5] text-[#0E7C66]"
                  : "border-[#E5E7EB] bg-[#FFFFFF] text-[#374151] hover:bg-[#F9FAFB]"
              }`}
            >
              {amt} GNOT
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs font-medium text-[#374151]">
          Custom amount (GNOT)
          <input
            type="number"
            min="0.1"
            step="0.5"
            value={gnotAmount}
            onChange={(e) => setGnotAmount(e.target.value)}
            className="font-mono-num mt-1.5 w-full rounded-xl border border-[#D1D5DB] px-3.5 py-2.5 text-sm text-[#111827]"
          />
        </label>

        {!walletAddress && (
          <p className="mt-3 rounded-xl bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
            Connect your wallet in the top bar first to send a transaction.
          </p>
        )}
        {statusMsg && (
          <p className="font-mono-num mt-3 break-all rounded-xl bg-[#F3F4F6] px-3.5 py-2.5 text-xs text-[#111827]">
            {statusMsg}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-full border border-[#D1D5DB] px-4 text-sm font-medium text-[#374151]">
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !walletAddress}
            onClick={handleConfirm}
            className="min-h-[40px] rounded-full bg-[#0E7C66] px-5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96] disabled:opacity-50"
          >
            {busy ? "Confirming..." : `Send ${gnotAmount} GNOT`}
          </button>
        </div>
      </div>
    </div>
  );
}
