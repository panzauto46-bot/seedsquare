import { useCallback, useEffect, useState } from "react";
import { Navbar, type AppRoute } from "./components/Navbar";
import { fetchAllRounds } from "./chain/onyxRpcClient";
import { PREVIEW_ROUND_SNAPSHOT, type RoundSnapshot } from "./domain/presets";
import { callRealmMethod, connectAdena } from "./wallet/adenaWallet";
import { ONYX_NETWORK } from "./config/network";
import { HomePage } from "./pages/HomePage";
import { RoundDetailPage } from "./pages/RoundDetailPage";
import { SimulatorPage } from "./pages/SimulatorPage";
import { CreateManagePage } from "./pages/CreateManagePage";
import { BadgesPage } from "./pages/BadgesPage";

export default function App() {
  const [route, setRoute] = useState<AppRoute>("home");
  const [rounds, setRounds] = useState<RoundSnapshot[]>([PREVIEW_ROUND_SNAPSHOT]);
  const [chainSource, setChainSource] = useState<"onyx" | "preview">("preview");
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
      setWalletError(err instanceof Error ? err.message : "Failed to connect Adena.");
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
      throw new Error("Connect Adena Wallet first.");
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        route={route}
        onNavigate={setRoute}
        walletAddress={walletAddress}
        chainSource={chainSource}
        onConnectWallet={handleConnect}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {walletError && (
          <div className="mb-6 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
            {walletError}
          </div>
        )}

        {route === "home" && (
          <HomePage
            rounds={rounds}
            chainSource={chainSource}
            onOpenRound={(id) => {
              setSelectedRoundId(id);
              setRoute("round");
            }}
            onOpenSimulator={() => setRoute("simulator")}
          />
        )}
        {route === "round" && activeRound && (
          <RoundDetailPage
            round={activeRound}
            walletAddress={walletAddress}
            onBack={() => setRoute("home")}
            onContribute={handleContribute}
            onFinalize={handleFinalize}
          />
        )}
        {route === "simulator" && <SimulatorPage />}
        {route === "manage" && (
          <CreateManagePage walletAddress={walletAddress} onRefreshRounds={loadRounds} />
        )}
        {route === "badges" && <BadgesPage walletAddress={walletAddress} />}
      </main>
    </div>
  );
}
