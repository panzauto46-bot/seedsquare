import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { SimulatorScenario } from "../domain/presets";

interface SimulatorControlsProps {
  scenario: SimulatorScenario;
  onChange: (next: SimulatorScenario) => void;
}

interface SliderRowProps {
  label: string;
  hint?: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
}

function SliderRow({ label, hint, valueDisplay, value, min, max, step = 1, onChange }: SliderRowProps) {
  return (
    <label className="block space-y-2">
      <span className="flex items-baseline justify-between gap-2 text-sm font-medium text-[#111827]">
        <span>{label}</span>
        <span className="font-mono-num text-sm font-bold text-[#0E7C66]">{valueDisplay}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="seed-slider w-full"
      />
      {hint && <span className="block text-xs text-[#6B7280]">{hint}</span>}
    </label>
  );
}

export function SimulatorControls({ scenario, onChange }: SimulatorControlsProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const update = (patch: Partial<SimulatorScenario>) => onChange({ ...scenario, ...patch });

  return (
    <section className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-6">
      <h2 className="text-lg font-bold text-[#111827]">Adjust inputs</h2>

      <div className="space-y-5">
        <SliderRow
          label="Matching pool"
          hint="Total grant pool split across projects."
          valueDisplay={`${scenario.matchingPoolGnot} GNOT`}
          value={scenario.matchingPoolGnot}
          min={100}
          max={5000}
          step={100}
          onChange={(v) => update({ matchingPoolGnot: v })}
        />
        <SliderRow
          label="Community supporters"
          hint="Independent wallets backing the community project."
          valueDisplay={`${scenario.crowdDonors} people`}
          value={scenario.crowdDonors}
          min={1}
          max={30}
          onChange={(v) => update({ crowdDonors: v })}
        />
        <SliderRow
          label="Colluding pair donation"
          hint="Two wallets coordinating across multiple projects."
          valueDisplay={`${scenario.colluderEachGnot} GNOT each`}
          value={scenario.colluderEachGnot}
          min={0}
          max={200}
          step={5}
          onChange={(v) => update({ colluderEachGnot: v })}
        />
      </div>

      <div className="border-t border-[#E5E7EB] pt-4">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex min-h-[36px] w-full items-center justify-between text-xs font-semibold text-[#4B5563] hover:text-[#111827]"
        >
          <span>Advanced settings</span>
          <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${showAdvanced ? "rotate-180" : ""}`} />
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            <SliderRow label="Single whale donation" valueDisplay={`${scenario.whaleGnot} GNOT`} value={scenario.whaleGnot} min={0} max={500} step={10} onChange={(v) => update({ whaleGnot: v })} />
            <SliderRow label="Each supporter gives" valueDisplay={`${scenario.crowdEachGnot} GNOT`} value={scenario.crowdEachGnot} min={1} max={50} onChange={(v) => update({ crowdEachGnot: v })} />
            <SliderRow label="Pairwise strictness M" valueDisplay={`${scenario.pairwiseMGnot} GNOT`} value={scenario.pairwiseMGnot} min={1} max={100} onChange={(v) => update({ pairwiseMGnot: v })} />
            <SliderRow label="Co-funded projects" valueDisplay={`${scenario.collusionOverlapProjects}`} value={scenario.collusionOverlapProjects} min={1} max={2} onChange={(v) => update({ collusionOverlapProjects: v })} />
            <SliderRow label="Early conviction bonus" valueDisplay={`+${scenario.convictionMaxBPS / 100}%`} value={scenario.convictionMaxBPS} min={0} max={5000} step={500} onChange={(v) => update({ convictionMaxBPS: v })} />
          </div>
        )}
      </div>
    </section>
  );
}
