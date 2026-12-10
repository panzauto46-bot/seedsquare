import { useMemo, useState } from "react";
import { computeAllocation, MODE_PAIRWISE_QF, MODE_STANDARD_QF } from "../domain/allocationEngine";
import { buildScenarioInputs, WHALE_VS_CROWD_PRESET, type SimulatorScenario } from "../domain/presets";
import { SimulatorControls } from "../components/SimulatorControls";
import { SimulatorComparisonChart } from "../components/SimulatorComparisonChart";

const STORY_PRESETS: Array<{ id: string; label: string; scenario: SimulatorScenario }> = [
  { id: "benchmark", label: "Whale vs. Crowd", scenario: WHALE_VS_CROWD_PRESET },
  {
    id: "collusion",
    label: "Stop Collusion",
    scenario: { ...WHALE_VS_CROWD_PRESET, colluderEachGnot: 100, pairwiseMGnot: 5 },
  },
  {
    id: "conviction",
    label: "Early Believer (+50%)",
    scenario: { ...WHALE_VS_CROWD_PRESET, convictionMaxBPS: 5000, donationBlockRatioPct: 10 },
  },
];

export function SimulatorPage() {
  const [scenario, setScenario] = useState<SimulatorScenario>(WHALE_VS_CROWD_PRESET);
  const [activePreset, setActivePreset] = useState<string>("benchmark");

  const { config, labels, stdOut, pwOut } = useMemo(() => {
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
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STORY_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setActivePreset(p.id);
              setScenario(p.scenario);
            }}
            className={`min-h-[36px] rounded-full border px-4 text-xs font-semibold transition-colors duration-150 active:scale-[0.96] ${
              activePreset === p.id
                ? "border-[#09090B] bg-[#09090B] text-white"
                : "border-[#E4E4E7] bg-[#FFFFFF] text-[#3F3F46] hover:bg-[#F4F4F5]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[310px_1fr]">
        <SimulatorControls
          scenario={scenario}
          onChange={(next) => {
            setActivePreset("custom");
            setScenario(next);
          }}
        />
        <SimulatorComparisonChart
          labels={labels}
          poolUgnot={config.matchingPool}
          standardResults={stdOut.results}
          pairwiseResults={pwOut.results}
        />
      </div>
    </div>
  );
}
