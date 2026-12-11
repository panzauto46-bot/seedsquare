import { Wallet } from "lucide-react";
import { shortAddress } from "../domain/formatGnot";
import { BrandLogo } from "./BrandLogo";

export type ActiveModal = "none" | "how" | "round" | "simulator" | "manage" | "badges";

interface NavbarProps {
  activeModal: ActiveModal;
  onOpenModal: (modal: ActiveModal) => void;
  walletAddress: string | null;
  chainSource: "mainnet" | "onyx" | "preview";
  onConnectWallet: () => void;
}

const MODAL_BUTTONS: Array<{ id: Exclude<ActiveModal, "none" | "round">; label: string }> = [
  { id: "how", label: "How it works" },
  { id: "simulator", label: "Simulator" },
  { id: "manage", label: "Launch" },
  { id: "badges", label: "Badges" },
];

export function Navbar({
  activeModal,
  onOpenModal,
  walletAddress,
  chainSource,
  onConnectWallet,
}: NavbarProps) {
  return (
    <header className="border-b border-[#E4E4E7] bg-[#FAFAFA]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onOpenModal("none")}
          className="flex min-h-[38px] items-center gap-2.5 text-left transition-opacity duration-150 hover:opacity-80"
        >
          <BrandLogo className="h-8 w-8 shrink-0 text-[#09090B]" />
          <span className="text-base font-extrabold tracking-tight text-[#09090B]">SeedSquare</span>
        </button>

        <nav className="flex items-center gap-1 rounded-full border border-[#E4E4E7] bg-[#FFFFFF] p-1">
          {MODAL_BUTTONS.map(({ id, label }) => {
            const active = activeModal === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onOpenModal(active ? "none" : id)}
                className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                  active ? "bg-[#09090B] text-white" : "text-[#52525B] hover:text-[#09090B]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 text-xs font-medium text-[#52525B] sm:inline-flex">
            <span className={`h-2 w-2 rounded-full ${chainSource === "preview" ? "border border-[#09090B] bg-white" : "bg-[#09090B]"}`} />
            {chainSource === "mainnet"
              ? "Gno.land mainnet"
              : chainSource === "onyx"
                ? "Onyx testnet"
                : "Demo mode"}
          </span>

          <button
            type="button"
            onClick={onConnectWallet}
            className="flex min-h-[38px] items-center gap-2 rounded-full bg-[#09090B] px-4 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96] sm:text-sm"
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
