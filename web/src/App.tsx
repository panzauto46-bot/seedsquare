import { useCallback, useEffect, useState } from "react";
import { Navbar, type ActiveModal } from "./components/Navbar";
import { ModalShell } from "./components/ModalShell";
import { HowItWorksModal } from "./components/HowItWorksModal";
import { fetchAllRounds } from "./chain/onyxRpcClient";
import { PREVIEW_ROUND_SNAPSHOT, type RoundSnapshot } from "./domain/presets";
import { callRealmMethod, connectAdena } from "./wallet/adenaWallet";
import { buildGnowebUrl, buildMainnetGnowebUrl, MAINNET_NETWORK, ONYX_NETWORK } from "./config/network";
import { HomePage } from "./pages/HomePage";
import { RoundDetailPage } from "./pages/RoundDetailPage";
import { SimulatorPage } from "./pages/SimulatorPage";
import { CreateManagePage } from "./pages/CreateManagePage";
import { BadgesPage } from "./pages/BadgesPage";

export default function App() {
  const [activeModal, setActiveModal] = useState<ActiveModal>("none");
  const [rounds, setRounds] = useState<RoundSnapshot[]>([PREVIEW_ROUND_SNAPSHOT]);
  const [chainSource, setChainSource] = useState<"mainnet" | "onyx" | "preview">("preview");
  const [selectedRoundId, setSelectedRoundId] = useState<number>(1);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);

  const loadRounds = useCallback(async () => {
    const res = await fetchAllRounds();
    if (res.rounds.length > 0) {
      setRounds(res.rounds);
      setSelectedRoundId(res.rounds[0].id);
    }
    setChainSource(res.source);
  }, []);

  useEffect(() => {
    loadRounds();
  }, [loadRounds]);

  const handleConnect = async () => {
    setWalletError(null);
    try {
      const addr = await connectAdena();
      setWalletAddress(addr);
    } catch (err) {
      setWalletError(err instanceof Error ? err.message : "Failed to connect wallet.");
    }
  };

  const handleContribute = async (roundId: number, projectId: number, gnotAmount: number) => {
    if (!walletAddress) {
      throw new Error("Wallet not connected.");
    }
    const ugnot = Math.round(gnotAmount * 1_000_000);
    const hash = await callRealmMethod({
      caller: walletAddress,
      realmPath: ONYX_NETWORK.seedsquareRealmPath,
      funcName: "Contribute",
      args: [String(roundId), String(projectId)],
      sendUgnot: ugnot,
    });
    await loadRounds();
    return hash;
  };

  const handleFinalize = async (roundId: number) => {
    if (!walletAddress) {
      throw new Error("Connect your wallet first.");
    }
    const hash = await callRealmMethod({
      caller: walletAddress,
      realmPath: ONYX_NETWORK.seedsquareRealmPath,
      funcName: "FinalizeRound",
      args: [String(roundId)],
    });
    await loadRounds();
    return hash;
  };

  const activeRound = rounds.find((r) => r.id === selectedRoundId) ?? rounds[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B]">
      <Navbar
        activeModal={activeModal}
        onOpenModal={setActiveModal}
        walletAddress={walletAddress}
        chainSource={chainSource}
        onConnectWallet={handleConnect}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-4 sm:px-6">
        {walletError && (
          <div className="mb-4 rounded-2xl border border-[#09090B] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#09090B]">
            {walletError}
          </div>
        )}

        <HomePage
          rounds={rounds}
          onOpenRound={(id) => {
            setSelectedRoundId(id);
            setActiveModal("round");
          }}
          onOpenSimulator={() => setActiveModal("simulator")}
          onOpenHowItWorks={() => setActiveModal("how")}
        />
      </main>

      <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs text-[#71717A] sm:px-6">
          <span>SeedSquare · Gno.land Mainnet (gnoland-1) & Onyx (onyx-1)</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={buildMainnetGnowebUrl(MAINNET_NETWORK.seedsquareRealmPath)}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#09090B] transition-opacity hover:opacity-75"
            >
              Mainnet (gnoweb)
            </a>
            <a
              href={buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath)}
              target="_blank"
              rel="noreferrer"
              className="text-[#52525B] transition-colors hover:text-[#09090B]"
            >
              Onyx Hub
            </a>
            <a
              href={buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath, "round/1")}
              target="_blank"
              rel="noreferrer"
              className="text-[#52525B] transition-colors hover:text-[#09090B]"
            >
              On-Chain SVG
            </a>
            <a
              href={buildGnowebUrl(ONYX_NETWORK.seedbadgeRealmPath)}
              target="_blank"
              rel="noreferrer"
              className="text-[#52525B] transition-colors hover:text-[#09090B]"
            >
              Badges
            </a>
            <a
              href="./llms.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[#52525B] transition-colors hover:text-[#09090B]"
            >
              llms.txt
            </a>
            <a
              href="https://github.com/panzauto46-bot/seedsquare"
              target="_blank"
              rel="noreferrer"
              className="text-[#52525B] transition-colors hover:text-[#09090B]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>

      <ModalShell
        open={activeModal === "how"}
        title="How SeedSquare works"
        subtitle="Quadratic funding + pairwise anti-collusion enforced on Gno.land"
        maxWidthClass="max-w-2xl"
        onClose={() => setActiveModal("none")}
      >
        <HowItWorksModal onOpenSimulator={() => setActiveModal("simulator")} />
      </ModalShell>

      <ModalShell
        open={activeModal === "round" && Boolean(activeRound)}
        title={activeRound?.title ?? "Funding Round"}
        subtitle={activeRound?.description}
        maxWidthClass="max-w-4xl"
        onClose={() => setActiveModal("none")}
      >
        {activeRound && (
          <RoundDetailPage
            round={activeRound}
            walletAddress={walletAddress}
            onContribute={handleContribute}
            onFinalize={handleFinalize}
          />
        )}
      </ModalShell>

      <ModalShell
        open={activeModal === "simulator"}
        title="Matching Simulator"
        subtitle="Adjust inputs or pick a preset to compare Standard QF vs. SeedSquare."
        maxWidthClass="max-w-4xl"
        onClose={() => setActiveModal("none")}
      >
        <SimulatorPage />
      </ModalShell>

      <ModalShell
        open={activeModal === "manage"}
        title="Launch or Manage"
        subtitle="Submit a project, start a round, or claim payouts."
        maxWidthClass="max-w-xl"
        onClose={() => setActiveModal("none")}
      >
        <CreateManagePage walletAddress={walletAddress} onRefreshRounds={loadRounds} />
      </ModalShell>

      <ModalShell
        open={activeModal === "badges"}
        title="Proof Badges"
        subtitle="Early Seed (1+ GNOT), Tavern Patron (10+ GNOT), or Funded Builder."
        maxWidthClass="max-w-3xl"
        onClose={() => setActiveModal("none")}
      >
        <BadgesPage walletAddress={walletAddress} />
      </ModalShell>
    </div>
  );
}
