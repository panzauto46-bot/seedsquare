import type { BadgeRecord } from "../chain/onyxRpcClient";
import { shortAddress } from "../domain/formatGnot";

interface BadgePreviewProps {
  badge: BadgeRecord;
}

export function BadgePreview({ badge }: BadgePreviewProps) {
  const pillStyle =
    badge.tier === "Tavern Patron"
      ? "bg-[#FEF3C7] text-[#92400E]"
      : badge.tier === "Funded Builder"
      ? "bg-[#DBEAFE] text-[#1E40AF]"
      : "bg-[#D1FAE5] text-[#065F46]";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#1F2937] bg-[#111827] p-6 text-white">
      <div>
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${pillStyle}`}>
          {badge.tier}
        </span>
        <h3 className="mt-4 text-lg font-bold text-[#F9FAFB]">SeedSquare Proof #{badge.id}</h3>
        <p className="mt-1 text-xs text-[#9CA3AF]">{badge.roundTitle}</p>
      </div>

      <div className="mt-6 border-t border-[#1F2937] pt-4">
        <div className="font-mono-num text-sm font-bold text-[#34D399]">{badge.amountDisplay}</div>
        <div className="font-mono-num mt-1 text-xs text-[#9CA3AF]">
          Holder: {shortAddress(badge.owner)}
        </div>
      </div>
    </article>
  );
}
