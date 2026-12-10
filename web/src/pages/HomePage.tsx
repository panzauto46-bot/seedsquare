import { useState } from "react";
import type { RoundSnapshot } from "../domain/presets";
import { RoundCard } from "../components/RoundCard";

interface HomePageProps {
  rounds: RoundSnapshot[];
  onOpenRound: (roundId: number) => void;
  onOpenSimulator: () => void;
  onOpenHowItWorks: () => void;
}

export function HomePage({ rounds, onOpenRound, onOpenSimulator, onOpenHowItWorks }: HomePageProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const currentRound = rounds[selectedIndex] ?? rounds[0];

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="space-y-6">
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#09090B] sm:text-5xl">
            Fairer funding for open-source builders.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-base">
            Ten people giving 10 GNOT beat one whale giving 100 GNOT — enforced automatically on Gno.land.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenSimulator}
            className="min-h-[42px] rounded-full bg-[#09090B] px-6 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96]"
          >
            Try simulator
          </button>
          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="min-h-[42px] rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-6 py-2 text-sm font-semibold text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] active:scale-[0.96]"
          >
            How it works
          </button>
        </div>

        <div className="grid gap-4 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-5 sm:grid-cols-3 sm:divide-x sm:divide-[#E4E4E7]">
          <div className="space-y-1.5 sm:pr-4">
            <span className="block text-xs text-[#71717A]">1 Whale (100 GNOT)</span>
            <p className="font-mono-num whitespace-nowrap text-xl font-bold text-[#71717A]">0 GNOT</p>
            <div className="h-1.5 rounded-full bg-[#F4F4F5]" />
            <span className="block text-[11px] text-[#71717A]">0% pool matched</span>
          </div>

          <div className="space-y-1.5 sm:px-4">
            <span className="block text-xs text-[#71717A]">2 Colluders (100 GNOT)</span>
            <p className="font-mono-num whitespace-nowrap text-xl font-bold text-[#52525B]">19.4 GNOT</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#F4F4F5]">
              <div className="h-full w-[5%] rounded-full bg-[#71717A]" />
            </div>
            <span className="block text-[11px] text-[#71717A]">Cut 78% by pairwise penalty</span>
          </div>

          <div className="space-y-1.5 sm:pl-4">
            <span className="block text-xs font-semibold text-[#09090B]">10 Crowd (100 GNOT)</span>
            <p className="font-mono-num whitespace-nowrap text-xl font-bold text-[#09090B]">961.2 GNOT</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#F4F4F5]">
              <div className="h-full w-[96%] rounded-full bg-[#09090B]" />
            </div>
            <span className="block text-[11px] text-[#09090B]">96% of matching pool</span>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        {rounds.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {rounds.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  idx === selectedIndex
                    ? "bg-[#09090B] text-white"
                    : "border border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                Round #{r.id}
              </button>
            ))}
          </div>
        )}
        {currentRound && <RoundCard round={currentRound} onOpen={onOpenRound} />}
      </section>
    </div>
  );
}
