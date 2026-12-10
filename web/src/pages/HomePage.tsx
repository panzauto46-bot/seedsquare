import { Compass, HeartHandshake, Scale } from "lucide-react";
import type { RoundSnapshot } from "../domain/presets";
import { RoundCard } from "../components/RoundCard";

interface HomePageProps {
  rounds: RoundSnapshot[];
  onOpenRound: (roundId: number) => void;
  onOpenSimulator: () => void;
}

const HOW_IT_WORKS = [
  { icon: Compass, title: "1. Pick a project", body: "Browse community-built Gno.land tools, apps, and packages." },
  { icon: HeartHandshake, title: "2. Give any amount", body: "Even a small 1 GNOT gift carries real quadratic matching power." },
  { icon: Scale, title: "3. Pool matches fairly", body: "Smart contracts reward broad support and penalize coordinated wallets." },
];

export function HomePage({ rounds, onOpenRound, onOpenSimulator }: HomePageProps) {
  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-[#E4E4E7] bg-[#FFFFFF] p-7 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#09090B] sm:text-5xl">
            Fairer funding for open-source builders.
          </h1>
          <p className="text-base leading-relaxed text-[#52525B] sm:text-lg">
            Ten people giving 10 GNOT unlock far more matching funds than one whale giving 100 GNOT — enforced automatically on Gno.land.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="min-h-[44px] rounded-full bg-[#09090B] px-6 py-2.5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96]"
            >
              Try the simulator
            </button>
            {rounds[0] && (
              <button
                type="button"
                onClick={() => onOpenRound(rounds[0].id)}
                className="min-h-[44px] rounded-full border border-[#D4D4D8] bg-[#FFFFFF] px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] active:scale-[0.96]"
              >
                Explore active round
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-[#E4E4E7] pt-7 md:grid-cols-3 md:divide-x md:divide-[#E4E4E7]">
          <div className="space-y-2 md:pr-6">
            <span className="text-xs font-medium text-[#71717A]">1 Whale (100 GNOT donated)</span>
            <p className="font-mono-num text-2xl font-bold text-[#71717A]">0 GNOT matched</p>
            <div className="h-2 rounded-full bg-[#F4F4F5]" />
            <p className="text-xs text-[#71717A]">One wallet alone never triggers matching.</p>
          </div>

          <div className="space-y-2 md:px-6">
            <span className="text-xs font-medium text-[#71717A]">2 Colluding Wallets (100 GNOT)</span>
            <p className="font-mono-num text-2xl font-bold text-[#52525B]">19.4 GNOT matched</p>
            <div className="h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
              <div className="h-full w-[4%] rounded-full bg-[#71717A]" />
            </div>
            <p className="text-xs text-[#71717A]">Cut 78% by pairwise anti-collusion math.</p>
          </div>

          <div className="space-y-2 md:pl-6">
            <span className="text-xs font-semibold text-[#09090B]">10 Community (100 GNOT total)</span>
            <p className="font-mono-num text-2xl font-bold text-[#09090B]">961.2 GNOT matched</p>
            <div className="h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
              <div className="h-full w-[96%] rounded-full bg-[#09090B]" />
            </div>
            <p className="text-xs text-[#09090B]">Grassroots support claims 96% of the pool.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 border-y border-[#E4E4E7] py-7 md:grid-cols-3">
        {HOW_IT_WORKS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] text-[#09090B]">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#09090B]">{title}</h2>
              <p className="mt-1 text-sm text-[#52525B]">{body}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold text-[#09090B]">Active funding rounds</h2>
          <span className="font-mono-num text-xs text-[#71717A]">{rounds.length} round(s)</span>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {rounds.map((r) => (
            <RoundCard key={r.id} round={r} onOpen={onOpenRound} />
          ))}
        </div>
      </section>
    </div>
  );
}
