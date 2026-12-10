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
      <section className="rounded-3xl border border-[#E5E7EB] bg-[#FFFFFF] p-7 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl">
            Fairer funding for open-source builders.
          </h1>
          <p className="text-base leading-relaxed text-[#4B5563] sm:text-lg">
            Ten people giving 10 GNOT unlock far more matching funds than one whale giving 100 GNOT — enforced automatically on Gno.land.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="min-h-[44px] rounded-full bg-[#0E7C66] px-6 py-2.5 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96]"
            >
              Try the simulator
            </button>
            {rounds[0] && (
              <button
                type="button"
                onClick={() => onOpenRound(rounds[0].id)}
                className="min-h-[44px] rounded-full border border-[#D1D5DB] bg-[#FFFFFF] px-6 py-2.5 text-sm font-semibold text-[#111827] transition-colors duration-150 hover:bg-[#F9FAFB] active:scale-[0.96]"
              >
                Explore active round
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-[#E5E7EB] pt-7 md:grid-cols-3 md:divide-x md:divide-[#E5E7EB]">
          <div className="space-y-2 md:pr-6">
            <span className="text-xs font-medium text-[#6B7280]">1 Whale (100 GNOT donated)</span>
            <p className="font-mono-num text-2xl font-bold text-[#B45309]">0 GNOT matched</p>
            <div className="h-2 rounded-full bg-[#F3F4F6]" />
            <p className="text-xs text-[#6B7280]">One wallet alone never triggers matching.</p>
          </div>

          <div className="space-y-2 md:px-6">
            <span className="text-xs font-medium text-[#6B7280]">2 Colluding Wallets (100 GNOT)</span>
            <p className="font-mono-num text-2xl font-bold text-[#B45309]">19.4 GNOT matched</p>
            <div className="h-2 overflow-hidden rounded-full bg-[#F3F4F6]">
              <div className="h-full w-[4%] rounded-full bg-[#D97706]" />
            </div>
            <p className="text-xs text-[#6B7280]">Cut 78% by pairwise anti-collusion math.</p>
          </div>

          <div className="space-y-2 md:pl-6">
            <span className="text-xs font-medium text-[#065F46]">10 Community (100 GNOT total)</span>
            <p className="font-mono-num text-2xl font-bold text-[#0E7C66]">961.2 GNOT matched</p>
            <div className="h-2 overflow-hidden rounded-full bg-[#F3F4F6]">
              <div className="h-full w-[96%] rounded-full bg-[#0E7C66]" />
            </div>
            <p className="text-xs text-[#065F46]">Grassroots support claims 96% of the pool.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 border-y border-[#E5E7EB] py-7 md:grid-cols-3">
        {HOW_IT_WORKS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#0E7C66]">
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#111827]">{title}</h2>
              <p className="mt-1 text-sm text-[#4B5563]">{body}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-bold text-[#111827]">Active funding rounds</h2>
          <span className="font-mono-num text-xs text-[#6B7280]">{rounds.length} round(s)</span>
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
