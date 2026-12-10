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
  const poolNum = Math.max(1, Number(poolUgnot));
  const stdCollusion = (standardResults[2]?.matchedAmount ?? 0n) + (standardResults[3]?.matchedAmount ?? 0n);
  const pwCollusion = (pairwiseResults[2]?.matchedAmount ?? 0n) + (pairwiseResults[3]?.matchedAmount ?? 0n);
  const reductionPct = stdCollusion > 0n ? Math.round(Number(((stdCollusion - pwCollusion) * 100n) / stdCollusion)) : 0;

  return (
    <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">Standard QF vs. Pairwise Anti-Collusion QF</h2>
          <p className="text-xs text-[#64748B]">Computed in pure BigInt matching contracts/p/qfmath to 1 ugnot precision.</p>
        </div>
        <span className="rounded-lg bg-[#FFFBEB] px-3 py-1.5 font-mono text-xs font-bold tabular-nums text-[#B45309]">
          Collusion share cut by {reductionPct}%
        </span>
      </div>

      <div className="space-y-4">
        {labels.map((label, idx) => {
          const stdAmt = standardResults[idx]?.matchedAmount ?? 0n;
          const pwAmt = pairwiseResults[idx]?.matchedAmount ?? 0n;
          const stdPct = Math.min(100, Math.round((Number(stdAmt) / poolNum) * 100));
          const pwPct = Math.min(100, Math.round((Number(pwAmt) / poolNum) * 100));
          const isColluder = idx >= 2;

          return (
            <div key={label} className="space-y-1.5 rounded-lg bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                <span>{label}</span>
                <span className="font-mono tabular-nums text-[#475569]">
                  Direct: {formatGnotFromUgnot(pairwiseResults[idx]?.directTotal ?? 0n, 0)} GNOT
                </span>
              </div>
              <div className="grid grid-cols-[96px_1fr_92px] items-center gap-2 text-xs">
                <span className="text-[#64748B]">Standard QF</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div className="h-full rounded-full bg-[#94A3B8] transition-[width] duration-200" style={{ width: `${stdPct}%` }} />
                </div>
                <span className="text-right font-mono tabular-nums text-[#475569]">{formatGnotFromUgnot(stdAmt, 1)}</span>
              </div>
              <div className="grid grid-cols-[96px_1fr_92px] items-center gap-2 text-xs">
                <span className="font-semibold text-[#0F172A]">Pairwise QF</span>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-full transition-[width] duration-200 ${isColluder ? "bg-[#D97706]" : "bg-[#0E7C66]"}`}
                    style={{ width: `${pwPct}%` }}
                  />
                </div>
                <span className={`text-right font-mono font-bold tabular-nums ${isColluder ? "text-[#B45309]" : "text-[#0E7C66]"}`}>
                  {formatGnotFromUgnot(pwAmt, 1)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
