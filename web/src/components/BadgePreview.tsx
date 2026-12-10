import type { BadgeRecord } from "../chain/onyxRpcClient";
import { shortAddress } from "../domain/formatGnot";

interface BadgePreviewProps {
  badge: BadgeRecord;
}

export function BadgePreview({ badge }: BadgePreviewProps) {
  const pillStyle =
    badge.tier === "Tavern Patron"
      ? "bg-[#FFFFFF] text-[#09090B]"
      : badge.tier === "Funded Builder"
      ? "border border-[#FFFFFF] bg-transparent text-[#FFFFFF]"
      : "bg-[#27272A] text-[#FAFAFA]";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#27272A] bg-[#09090B] p-6 text-white">
      <div>
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${pillStyle}`}>
          {badge.tier}
        </span>
        <h3 className="mt-4 text-lg font-bold text-[#FAFAFA]">SeedSquare Proof #{badge.id}</h3>
        <p className="mt-1 text-xs text-[#A1A1AA]">{badge.roundTitle}</p>
      </div>

      <div className="mt-6 border-t border-[#27272A] pt-4">
        <div className="font-mono-num text-sm font-bold text-[#FFFFFF]">{badge.amountDisplay}</div>
        <div className="font-mono-num mt-1 text-xs text-[#A1A1AA]">
          Holder: {shortAddress(badge.owner)}
        </div>
      </div>
    </article>
  );
}
