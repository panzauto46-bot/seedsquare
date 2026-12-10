import type { RoundSnapshot } from "../domain/presets";
import { formatGnotFromUgnot } from "../domain/formatGnot";

interface RoundCardProps {
  round: RoundSnapshot;
  onOpen: (roundId: number) => void;
}

export function RoundCard({ round, onOpen }: RoundCardProps) {
  const totalDirect = round.projects.reduce((acc, p) => acc + p.directTotal, 0);
  const span = Math.max(1, round.endBlock - round.startBlock);
  const elapsed = Math.min(span, Math.max(0, round.currentBlock - round.startBlock));
  const progressPct = Math.round((elapsed / span) * 100);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6 transition-colors duration-150 hover:border-[#CBD5E1]">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 font-semibold text-[#0E7C66]">
            {round.mode === 1 ? "Anti-collusion active" : "Standard matching"}
          </span>
          <span className="font-medium text-[#6B7280]">{round.status}</span>
        </div>

        <h3 className="mt-4 text-xl font-bold text-[#111827]">{round.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{round.description}</p>
      </div>

      <div className="mt-6 space-y-5">
        <div className="grid grid-cols-3 divide-x divide-[#E5E7EB] border-y border-[#E5E7EB] py-3.5">
          <div className="pr-3">
            <span className="block text-xs text-[#6B7280]">Matching pool</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#111827]">
              {formatGnotFromUgnot(round.matchingPool, 0)} GNOT
            </span>
          </div>
          <div className="px-3">
            <span className="block text-xs text-[#6B7280]">Community raised</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#111827]">
              {formatGnotFromUgnot(totalDirect, 0)} GNOT
            </span>
          </div>
          <div className="pl-3">
            <span className="block text-xs text-[#6B7280]">Projects</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#111827]">
              {round.projects.length}
            </span>
          </div>
        </div>

        <div>
          <div className="font-mono-num flex justify-between text-xs text-[#6B7280]">
            <span>{progressPct}% through round</span>
            <span>Ends block {round.endBlock.toLocaleString()}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F3F4F6]">
            <div className="h-full rounded-full bg-[#0E7C66] transition-[width] duration-200" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(round.id)}
          className="min-h-[42px] w-full rounded-xl bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#1F2937] active:scale-[0.96]"
        >
          View projects &amp; match share
        </button>
      </div>
    </article>
  );
}
