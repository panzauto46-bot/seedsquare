import type { BadgeRecord } from "../chain/onyxRpcClient";
import { shortAddress } from "../domain/formatGnot";

interface BadgePreviewProps {
  badge: BadgeRecord;
}

export function BadgePreview({ badge }: BadgePreviewProps) {
  const pillStyle =
    badge.tier === "Tavern Patron"
      ? "bg-[#FFFBEB] text-[#B45309]"
      : badge.tier === "Funded Builder"
      ? "bg-[#EFF6FF] text-[#1D4ED8]"
      : "bg-[#ECFDF5] text-[#0E7C66]";

  return (
    <article className="rounded-xl border border-[#334155] bg-[#0F172A] p-5 text-white">
      <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${pillStyle}`}>
        {badge.tier}
      </span>
      <h3 className="mt-3 text-base font-bold text-[#F8FAFC]">SeedSquare Proof #{badge.id}</h3>
      <p className="mt-1 text-xs text-[#94A3B8]">{badge.roundTitle}</p>
      <div className="mt-4 border-t border-[#1E293B] pt-3 font-mono text-sm font-bold tabular-nums text-[#34D399]">
        {badge.amountDisplay}
      </div>
      <div className="mt-1 font-mono text-xs text-[#94A3B8]">
        Holder: {shortAddress(badge.owner)}
      </div>
    </article>
  );
}
