import { Compass, HeartHandshake, Scale } from "lucide-react";

interface HowItWorksModalProps {
  onOpenSimulator: () => void;
}

const STEPS = [
  {
    icon: Compass,
    title: "1. Pick a project",
    body: "Browse verified Gno.land projects competing for community matching in an open round.",
  },
  {
    icon: HeartHandshake,
    title: "2. Donate any amount",
    body: "Even a small 1 GNOT donation counts. Many independent supporters outweigh one whale.",
  },
  {
    icon: Scale,
    title: "3. Fair on-chain matching",
    body: "Pairwise Quadratic Funding penalizes wallets that coordinate together, protecting the pool.",
  },
];

export function HowItWorksModal({ onOpenSimulator }: HowItWorksModalProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E4E4E7] bg-[#FFFFFF] text-[#09090B]">
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <h3 className="mt-3 text-sm font-bold text-[#09090B]">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52525B]">{body}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-4">
        <p className="text-xs text-[#52525B]">
          All allocation math runs deterministically in pure integer Gno (`p/qfmath`) with zero backend database.
        </p>
        <button
          type="button"
          onClick={onOpenSimulator}
          className="min-h-[38px] rounded-full bg-[#09090B] px-5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96]"
        >
          Open simulator
        </button>
      </div>
    </div>
  );
}
