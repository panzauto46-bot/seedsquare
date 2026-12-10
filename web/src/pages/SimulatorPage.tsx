import { useMemo, useState } from "react";
import { computeAllocation, MODE_PAIRWISE_QF, MODE_STANDARD_QF } from "../domain/allocationEngine";
import { buildScenarioInputs, WHALE_VS_CROWD_PRESET, type SimulatorScenario } from "../domain/presets";
import { SimulatorControls } from "../components/SimulatorControls";
import { SimulatorComparisonChart } from "../components/SimulatorComparisonChart";
import { formatGnotFromUgnot } from "../domain/formatGnot";

export function SimulatorPage() {
  const [scenario, setScenario] = useState<SimulatorScenario>(WHALE_VS_CROWD_PRESET);

  const { config, projectIds, labels, stdOut, pwOut } = useMemo(() => {
    const built = buildScenarioInputs(scenario);
    const stdOut = computeAllocation(
      { ...built.config, mode: MODE_STANDARD_QF },
      built.projectIds,
      built.inputs
    );
    const pwOut = computeAllocation(
      { ...built.config, mode: MODE_PAIRWISE_QF },
      built.projectIds,
      built.inputs
    );
    return { ...built, stdOut, pwOut };
  }, [scenario]);

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold text-[#0F172A]">Interactive Matching & Anti-Collusion Simulator</h1>
        <p className="text-sm text-[#475569]">
          Test how Pairwise-Bounded QF and Conviction Weights defend matching pools against whales and coordinated Sybil rings using the exact BigInt math deployed in Gno.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <SimulatorControls
          scenario={scenario}
          onChange={setScenario}
          onLoadBenchmark={() => setScenario(WHALE_VS_CROWD_PRESET)}
        />

        <div className="space-y-5">
          <SimulatorComparisonChart
            labels={labels}
            poolUgnot={config.matchingPool}
            standardResults={stdOut.results}
            pairwiseResults={pwOut.results}
          />

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="px-4 py-2.5">Project</th>
                  <th className="px-4 py-2.5 text-right">Unique donors</th>
                  <th className="px-4 py-2.5 text-right">Direct (GNOT)</th>
                  <th className="px-4 py-2.5 text-right">Standard match</th>
                  <th className="px-4 py-2.5 text-right">Pairwise match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {projectIds.map((pid, idx) => (
                  <tr key={pid.toString()}>
                    <td className="px-4 py-2.5 font-semibold text-[#0F172A]">{labels[idx]}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {pwOut.results[idx].uniqueContributors}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                      {formatGnotFromUgnot(pwOut.results[idx].directTotal, 2)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#64748B]">
                      {formatGnotFromUgnot(stdOut.results[idx].matchedAmount, 4)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-bold tabular-nums ${
                        idx >= 2 ? "text-[#B45309]" : "text-[#0E7C66]"
                      }`}
                    >
                      {formatGnotFromUgnot(pwOut.results[idx].matchedAmount, 4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
