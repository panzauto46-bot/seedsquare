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
    <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#0E7C66]">
            {round.mode === 1 ? "Pairwise QF" : "Standard QF"}
          </span>
          <span className="rounded-md bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#334155]">
            {round.status}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-[#0F172A]">{round.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{round.description}</p>
      </div>

      <div className="mt-5 space-y-4">
        <div className="grid grid-cols-3 gap-3 rounded-lg bg-[#F8FAFC] p-3">
          <div>
            <span className="block text-xs text-[#64748B]">Matching pool</span>
            <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-[#0F172A]">
              {formatGnotFromUgnot(round.matchingPool, 0)} GNOT
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#64748B]">Direct raised</span>
            <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-[#0F172A]">
              {formatGnotFromUgnot(totalDirect, 1)} GNOT
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#64748B]">Projects</span>
            <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums text-[#0F172A]">
              {round.projects.length}
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-[#64748B] tabular-nums">
            <span>Block {round.currentBlock.toLocaleString()}</span>
            <span>{progressPct}% elapsed (end {round.endBlock.toLocaleString()})</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#0E7C66] transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(round.id)}
          className="min-h-[40px] w-full rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC] active:scale-[0.96]"
        >
          Inspect round allocations
        </button>
      </div>
    </article>
  );
}
