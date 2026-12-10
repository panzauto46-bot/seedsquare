import { RotateCcw } from "lucide-react";
import type { SimulatorScenario } from "../domain/presets";

interface SimulatorControlsProps {
  scenario: SimulatorScenario;
  onChange: (next: SimulatorScenario) => void;
  onLoadBenchmark: () => void;
}

interface SliderRowProps {
  label: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
}

function SliderRow({ label, valueDisplay, value, min, max, step = 1, onChange }: SliderRowProps) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center justify-between text-xs font-medium text-[#334155]">
        <span>{label}</span>
        <span className="font-mono font-bold tabular-nums text-[#0F172A]">{valueDisplay}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-[#0E7C66]"
      />
    </label>
  );
}

export function SimulatorControls({ scenario, onChange, onLoadBenchmark }: SimulatorControlsProps) {
  const update = (patch: Partial<SimulatorScenario>) => onChange({ ...scenario, ...patch });

  return (
    <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#0F172A]">Scenario parameters</h2>
        <button
          type="button"
          onClick={onLoadBenchmark}
          className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-transform duration-150 hover:bg-[#F1F5F9] active:scale-[0.96]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          Load benchmark
        </button>
      </div>

      <div className="space-y-3.5">
        <SliderRow label="Matching pool" valueDisplay={`${scenario.matchingPoolGnot} GNOT`} value={scenario.matchingPoolGnot} min={100} max={5000} step={100} onChange={(v) => update({ matchingPoolGnot: v })} />
        <SliderRow label="Pairwise penalty M (lower = stricter)" valueDisplay={`${scenario.pairwiseMGnot} GNOT`} value={scenario.pairwiseMGnot} min={1} max={100} onChange={(v) => update({ pairwiseMGnot: v })} />
        <SliderRow label="Single whale donation" valueDisplay={`${scenario.whaleGnot} GNOT`} value={scenario.whaleGnot} min={0} max={500} step={10} onChange={(v) => update({ whaleGnot: v })} />
        <SliderRow label="Independent crowd donors" valueDisplay={`${scenario.crowdDonors} wallets`} value={scenario.crowdDonors} min={1} max={30} onChange={(v) => update({ crowdDonors: v })} />
        <SliderRow label="Each crowd donation" valueDisplay={`${scenario.crowdEachGnot} GNOT`} value={scenario.crowdEachGnot} min={1} max={50} onChange={(v) => update({ crowdEachGnot: v })} />
        <SliderRow label="Colluding pair donation each" valueDisplay={`${scenario.colluderEachGnot} GNOT`} value={scenario.colluderEachGnot} min={0} max={200} step={5} onChange={(v) => update({ colluderEachGnot: v })} />
        <SliderRow label="Projects co-funded by colluders" valueDisplay={`${scenario.collusionOverlapProjects} projects`} value={scenario.collusionOverlapProjects} min={1} max={2} onChange={(v) => update({ collusionOverlapProjects: v })} />
        <SliderRow label="Max early conviction bonus" valueDisplay={`+${scenario.convictionMaxBPS / 100}%`} value={scenario.convictionMaxBPS} min={0} max={5000} step={500} onChange={(v) => update({ convictionMaxBPS: v })} />
      </div>
    </section>
  );
}
