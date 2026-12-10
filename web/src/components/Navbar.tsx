import { ShieldCheck, SlidersHorizontal, Award, Layers, PlusCircle, Wallet } from "lucide-react";
import { shortAddress } from "../domain/formatGnot";

export type AppRoute = "home" | "round" | "simulator" | "manage" | "badges";

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  walletAddress: string | null;
  chainSource: "onyx" | "preview";
  onConnectWallet: () => void;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string; icon: typeof Layers }> = [
  { id: "home", label: "Rounds", icon: Layers },
  { id: "simulator", label: "Simulator", icon: SlidersHorizontal },
  { id: "manage", label: "Manage", icon: PlusCircle },
  { id: "badges", label: "Badges", icon: Award },
];

export function Navbar({ route, onNavigate, walletAddress, chainSource, onConnectWallet }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex min-h-[40px] items-center gap-2.5 text-left transition-opacity duration-150 hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0E7C66] text-white">
            <ShieldCheck className="h-5 w-5" strokeWidth={2} />
          </span>
          <span>
            <span className="block text-base font-bold tracking-tight text-[#0F172A]">SeedSquare</span>
            <span className="block text-xs text-[#64748B]">Pairwise QF on Gno.land</span>
          </span>
        </button>

        <nav className="flex items-center gap-1 rounded-xl bg-[#F1F5F9] p-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = route === id || (route === "round" && id === "home");
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#FFFFFF] text-[#0F172A] shadow-xs"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium sm:inline-flex ${
              chainSource === "onyx"
                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${chainSource === "onyx" ? "bg-[#0E7C66]" : "bg-[#D97706]"}`} />
            {chainSource === "onyx" ? "onyx-1 live" : "onyx-1 preview"}
          </span>

          <button
            type="button"
            onClick={onConnectWallet}
            className="flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#1E293B] active:scale-[0.96]"
          >
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
            <span className="tabular-nums">
              {walletAddress ? shortAddress(walletAddress) : "Connect Adena"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
