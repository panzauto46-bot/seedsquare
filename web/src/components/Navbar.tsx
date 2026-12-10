import { Sprout, Wallet } from "lucide-react";
import { shortAddress } from "../domain/formatGnot";

export type AppRoute = "home" | "round" | "simulator" | "manage" | "badges";

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  walletAddress: string | null;
  chainSource: "onyx" | "preview";
  onConnectWallet: () => void;
}

const NAV_ITEMS: Array<{ id: AppRoute; label: string }> = [
  { id: "home", label: "Explore" },
  { id: "simulator", label: "Simulator" },
  { id: "manage", label: "Launch" },
  { id: "badges", label: "Badges" },
];

export function Navbar({ route, onNavigate, walletAddress, chainSource, onConnectWallet }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FAFAF9]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex min-h-[40px] items-center gap-2.5 text-left transition-opacity duration-150 hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E7C66] text-white">
            <Sprout className="h-5 w-5" strokeWidth={2} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#111827]">SeedSquare</span>
        </button>

        <nav className="flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#FFFFFF] p-1">
          {NAV_ITEMS.map(({ id, label }) => {
            const active = route === id || (route === "round" && id === "home");
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`min-h-[34px] rounded-full px-4 py-1 text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "bg-[#111827] text-white"
                    : "text-[#4B5563] hover:text-[#111827]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 text-xs font-medium text-[#4B5563] sm:inline-flex">
            <span className={`h-2 w-2 rounded-full ${chainSource === "onyx" ? "bg-[#0E7C66]" : "bg-[#D97706]"}`} />
            {chainSource === "onyx" ? "Onyx testnet" : "Demo mode"}
          </span>

          <button
            type="button"
            onClick={onConnectWallet}
            className="flex min-h-[40px] items-center gap-2 rounded-full bg-[#0E7C66] px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96]"
          >
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-mono-num">
              {walletAddress ? shortAddress(walletAddress) : "Connect wallet"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
