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
    <article className="flex flex-col justify-between rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6 transition-colors duration-150 hover:border-[#A1A1AA]">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center rounded-full border border-[#09090B] bg-[#FAFAFA] px-3 py-1 font-semibold text-[#09090B]">
            {round.mode === 1 ? "Anti-collusion active" : "Standard matching"}
          </span>
          <span className="font-medium text-[#71717A]">{round.status}</span>
        </div>

        <h3 className="mt-4 text-xl font-bold text-[#09090B]">{round.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{round.description}</p>
      </div>

      <div className="mt-6 space-y-5">
        <div className="grid grid-cols-3 divide-x divide-[#E4E4E7] border-y border-[#E4E4E7] py-3.5">
          <div className="pr-3">
            <span className="block text-xs text-[#71717A]">Matching pool</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#09090B]">
              {formatGnotFromUgnot(round.matchingPool, 0)} GNOT
            </span>
          </div>
          <div className="px-3">
            <span className="block text-xs text-[#71717A]">Community raised</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#09090B]">
              {formatGnotFromUgnot(totalDirect, 0)} GNOT
            </span>
          </div>
          <div className="pl-3">
            <span className="block text-xs text-[#71717A]">Projects</span>
            <span className="font-mono-num mt-1 block text-base font-bold text-[#09090B]">
              {round.projects.length}
            </span>
          </div>
        </div>

        <div>
          <div className="font-mono-num flex justify-between text-xs text-[#71717A]">
            <span>{progressPct}% through round</span>
            <span>Ends block {round.endBlock.toLocaleString()}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
            <div className="h-full rounded-full bg-[#09090B] transition-[width] duration-200" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(round.id)}
          className="min-h-[42px] w-full rounded-xl bg-[#09090B] px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96]"
        >
          View projects &amp; match share
        </button>
      </div>
    </article>
  );
}
