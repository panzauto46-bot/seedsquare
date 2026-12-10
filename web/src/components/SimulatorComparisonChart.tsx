import { useState } from "react";
import type { ProjectResult } from "../domain/allocationEngine";
import { formatGnotFromUgnot } from "../domain/formatGnot";

interface SimulatorComparisonChartProps {
  labels: string[];
  poolUgnot: bigint;
  standardResults: ProjectResult[];
  pairwiseResults: ProjectResult[];
}

export function SimulatorComparisonChart({
  labels,
  poolUgnot,
  standardResults,
  pairwiseResults,
}: SimulatorComparisonChartProps) {
  const [showExact, setShowExact] = useState(false);
  const poolNum = Math.max(1, Number(poolUgnot));
  const stdCollusion = (standardResults[2]?.matchedAmount ?? 0n) + (standardResults[3]?.matchedAmount ?? 0n);
  const pwCollusion = (pairwiseResults[2]?.matchedAmount ?? 0n) + (pairwiseResults[3]?.matchedAmount ?? 0n);
  const reductionPct = stdCollusion > 0n ? Math.round(Number(((stdCollusion - pwCollusion) * 100n) / stdCollusion)) : 0;

  return (
    <section className="space-y-5 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#09090B]">Where the matching pool goes</h2>
          <p className="text-sm text-[#52525B]">
            Pairwise QF keeps funds with broad community support and cuts collusion by{" "}
            <span className="font-mono-num font-bold text-[#09090B]">{reductionPct}%</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowExact((v) => !v)}
          className="min-h-[34px] rounded-full border border-[#E4E4E7] px-3 text-xs font-medium text-[#52525B] hover:text-[#09090B]"
        >
          {showExact ? "Hide exact ugnot" : "Show exact ugnot"}
        </button>
      </div>

      <div className="divide-y divide-[#E4E4E7]">
        {labels.map((label, idx) => {
          const stdAmt = standardResults[idx]?.matchedAmount ?? 0n;
          const pwAmt = pairwiseResults[idx]?.matchedAmount ?? 0n;
          const stdPct = Math.min(100, Math.round((Number(stdAmt) / poolNum) * 100));
          const pwPct = Math.min(100, Math.round((Number(pwAmt) / poolNum) * 100));
          const isColluder = idx >= 2;
          const decimals = showExact ? 4 : 1;

          return (
            <div key={label} className="space-y-2.5 py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-[#09090B]">{label}</span>
                <span className="font-mono-num text-xs text-[#71717A]">
                  {pairwiseResults[idx]?.uniqueContributors ?? 0} supporter(s) · {formatGnotFromUgnot(pairwiseResults[idx]?.directTotal ?? 0n, 0)} GNOT donated
                </span>
              </div>

              <div className="grid grid-cols-[100px_1fr_104px] items-center gap-3 text-xs">
                <span className="text-[#71717A]">Standard QF</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#F4F4F5]">
                  <div className="h-full rounded-full bg-[#D4D4D8] transition-[width] duration-200" style={{ width: `${stdPct}%` }} />
                </div>
                <span className="font-mono-num text-right text-[#71717A]">{formatGnotFromUgnot(stdAmt, decimals)} GNOT</span>
              </div>

              <div className="grid grid-cols-[100px_1fr_104px] items-center gap-3 text-xs">
                <span className="font-semibold text-[#09090B]">SeedSquare</span>
                <div className="h-3 overflow-hidden rounded-full bg-[#F4F4F5]">
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${isColluder ? "bg-[#71717A]" : "bg-[#09090B]"}`}
                    style={{ width: `${pwPct}%` }}
                  />
                </div>
                <span className={`font-mono-num text-right font-bold ${isColluder ? "text-[#52525B]" : "text-[#09090B]"}`}>
                  {formatGnotFromUgnot(pwAmt, decimals)} GNOT
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
