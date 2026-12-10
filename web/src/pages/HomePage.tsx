import type { RoundSnapshot } from "../domain/presets";
import { RoundCard } from "../components/RoundCard";
import { formatGnotFromUgnot } from "../domain/formatGnot";

interface HomePageProps {
  rounds: RoundSnapshot[];
  chainSource: "onyx" | "preview";
  onOpenRound: (roundId: number) => void;
  onOpenSimulator: () => void;
}

export function HomePage({ rounds, chainSource, onOpenRound, onOpenSimulator }: HomePageProps) {
  const totalPool = rounds.reduce((acc, r) => acc + r.matchingPool, 0);
  const totalDirect = rounds.reduce(
    (acc, r) => acc + r.projects.reduce((s, p) => s + p.directTotal, 0),
    0
  );

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Stop whale monopolies and Sybil collusion in public goods funding.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-[#475569] sm:text-base">
            SeedSquare computes integer-exact Pairwise Quadratic Funding and block-height conviction weights directly inside Gno smart contracts, rendering live analytics in gnoweb and this dApp with zero backend servers.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="min-h-[42px] rounded-lg bg-[#0E7C66] px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96]"
            >
              Launch collusion simulator
            </button>
            {rounds[0] && (
              <button
                type="button"
                onClick={() => onOpenRound(rounds[0].id)}
                className="min-h-[42px] rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC] active:scale-[0.96]"
              >
                Inspect active round
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-4">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5">
            <span className="text-xs text-[#64748B]">1 Whale (100 GNOT)</span>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#B45309]">0.00 GNOT</p>
            <span className="text-xs text-[#64748B]">Matched allocation</span>
          </div>
          <div className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3.5">
            <span className="text-xs text-[#065F46]">10 Crowd (10 GNOT ea)</span>
            <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#0E7C66]">961.16 GNOT</p>
            <span className="text-xs text-[#065F46]">96.1% of 1,000 pool</span>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5">
            <span className="text-xs text-[#64748B]">Active pool ({chainSource})</span>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-[#0F172A]">
              {formatGnotFromUgnot(totalPool, 0)} GNOT
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5">
            <span className="text-xs text-[#64748B]">Direct community</span>
            <p className="mt-1 font-mono text-base font-bold tabular-nums text-[#0F172A]">
              {formatGnotFromUgnot(totalDirect, 1)} GNOT
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F172A]">Funding rounds</h2>
          <span className="font-mono text-xs text-[#64748B]">{rounds.length} round(s)</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {rounds.map((r) => (
            <RoundCard key={r.id} round={r} onOpen={onOpenRound} />
          ))}
        </div>
      </section>
    </div>
  );
}
