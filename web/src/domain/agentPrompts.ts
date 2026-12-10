import { ONYX_NETWORK, buildGnowebUrl } from "../config/network";
import { formatGnotFromUgnot } from "./formatGnot";
import type { RoundSnapshot } from "./presets";

export type AgentPromptMode = "round" | "submit" | "sdk";

export function buildAgentPrompt(mode: AgentPromptMode, round: RoundSnapshot): string {
  const poolDisplay = `${formatGnotFromUgnot(round.matchingPool, 0)} GNOT`;
  const roundUrl = buildGnowebUrl(ONYX_NETWORK.seedsquareRealmPath, `round/${round.id}`);
  const approvedProjects = round.projects
    .filter((p) => p.approved)
    .map((p) => `  - Project #${p.id}: ${p.title} (${formatGnotFromUgnot(p.directTotal, 1)} GNOT raised)`)
    .join("\n");

  if (mode === "submit") {
    return [
      `Help me register an open-source project in SeedSquare Round #${round.id} on Gno.land Onyx Testnet (${ONYX_NETWORK.chainId}).`,
      ``,
      `Protocol spec: ${ONYX_NETWORK.llmsTxtUrl}`,
      `Realm: ${ONYX_NETWORK.seedsquareRealmPath}`,
      `RPC: ${ONYX_NETWORK.rpcUrl}:443`,
      `Target round: #${round.id} "${round.title}" (${poolDisplay} matching pool, ends block ${round.endBlock})`,
      ``,
      `1. Inspect current round JSON first:`,
      `   gnokey query -remote ${ONYX_NETWORK.rpcUrl}:443 -data "${ONYX_NETWORK.seedsquareRealmPath}.GetRoundJSON(${round.id})" vm/qeval`,
      `2. Ask me for my project title, 1-line summary, GitHub repo URL, payout g1... address, and gnokey key name.`,
      `3. Prepare (and ask for confirmation before broadcasting):`,
      `   gnokey maketx call -pkgpath ${ONYX_NETWORK.seedsquareRealmPath} -func RegisterProject -args ${round.id} -args <PAYOUT_ADDR> -args "<TITLE>" -args "<SUMMARY>" -args "<REPO_URL>" -gas-fee 300000ugnot -gas-wanted 10000000 -chainid ${ONYX_NETWORK.chainId} -remote ${ONYX_NETWORK.rpcUrl}:443 -broadcast <KEY_NAME>`,
    ].join("\n");
  }

  if (mode === "sdk") {
    return [
      `Help me integrate SeedSquare's composable Gno packages into my Gno.land realm on Onyx (${ONYX_NETWORK.chainId}).`,
      ``,
      `Protocol spec: ${ONYX_NETWORK.llmsTxtUrl}`,
      `Packages deployed live on ${ONYX_NETWORK.chainId}:`,
      `- Integer Pairwise Anti-Collusion QF + Conviction math: ${ONYX_NETWORK.qfmathPackagePath}`,
      `- Escaped pure-Gno SVG chart & badge generator: ${ONYX_NETWORK.svgchartPackagePath}`,
      ``,
      `Example imports:`,
      `import (`,
      `    "${ONYX_NETWORK.qfmathPackagePath}"`,
      `    "${ONYX_NETWORK.svgchartPackagePath}"`,
      `)`,
      ``,
      `Inspect the deployed package files cleanly via:`,
      `gnokey query -remote ${ONYX_NETWORK.rpcUrl}:443 -data "${ONYX_NETWORK.qfmathPackagePath}" vm/qfile`,
      `gnokey query -remote ${ONYX_NETWORK.rpcUrl}:443 -data "${ONYX_NETWORK.svgchartPackagePath}" vm/qfile`,
    ].join("\n");
  }

  return [
    `Inspect and help me participate in SeedSquare Round #${round.id} on Gno.land Onyx Testnet (${ONYX_NETWORK.chainId}).`,
    ``,
    `Agent guide: ${ONYX_NETWORK.llmsTxtUrl}`,
    `Live gnoweb page: ${roundUrl}`,
    `Realm: ${ONYX_NETWORK.seedsquareRealmPath}`,
    `Badge realm: ${ONYX_NETWORK.seedbadgeRealmPath}`,
    `RPC: ${ONYX_NETWORK.rpcUrl}:443`,
    ``,
    `Round #${round.id}: ${round.title} (${round.status}, Pool: ${poolDisplay}, Ends block ${round.endBlock})`,
    `Approved projects:`,
    approvedProjects || "  - None approved yet",
    ``,
    `Steps:`,
    `1. Fetch live state: gnokey query -remote ${ONYX_NETWORK.rpcUrl}:443 -data "${ONYX_NETWORK.seedsquareRealmPath}.GetRoundJSON(${round.id})" vm/qeval`,
    `2. Summarize direct vs. Pairwise Anti-Collusion QF matching estimates and ask which project + GNOT amount + gnokey key I want to use before signing any tx.`,
    `3. Contribute via: gnokey maketx call -pkgpath ${ONYX_NETWORK.seedsquareRealmPath} -func Contribute -args ${round.id} -args <PROJECT_ID> -send <UGNOT>ugnot -gas-fee 300000ugnot -gas-wanted 10000000 -chainid ${ONYX_NETWORK.chainId} -remote ${ONYX_NETWORK.rpcUrl}:443 -broadcast <KEY_NAME>`,
  ].join("\n");
}
