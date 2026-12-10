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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#09090B]">Support {project.title}</h3>
            <p className="mt-1 text-xs text-[#71717A]">Your gift goes directly to the project and unlocks pool matching.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-[#71717A] hover:bg-[#F4F4F5]">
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
                  ? "border-[#09090B] bg-[#09090B] text-white"
                  : "border-[#E4E4E7] bg-[#FFFFFF] text-[#3F3F46] hover:bg-[#FAFAFA]"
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
            className="font-mono-num mt-1.5 w-full rounded-xl border border-[#D4D4D8] px-3.5 py-2.5 text-sm text-[#09090B]"
          />
        </label>

        {!walletAddress && (
          <p className="mt-3 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-[#52525B]">
            Connect your wallet in the top bar first to send a transaction.
          </p>
        )}
        {statusMsg && (
          <p className="font-mono-num mt-3 break-all rounded-xl bg-[#F4F4F5] px-3.5 py-2.5 text-xs text-[#09090B]">
            {statusMsg}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-full border border-[#D4D4D8] px-4 text-sm font-medium text-[#3F3F46]">
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !walletAddress}
            onClick={handleConfirm}
            className="min-h-[40px] rounded-full bg-[#09090B] px-5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96] disabled:opacity-40"
          >
            {busy ? "Confirming..." : `Send ${gnotAmount} GNOT`}
          </button>
        </div>
      </div>
    </div>
  );
}
