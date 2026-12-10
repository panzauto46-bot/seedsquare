import type { AllocationConfig, ContributionInput } from "./allocationEngine";
import { MODE_PAIRWISE_QF } from "./allocationEngine";

export interface RoundProject {
  id: number;
  owner: string;
  payoutAddress: string;
  title: string;
  summary: string;
  repoURL: string;
  approved: boolean;
  directTotal: number;
  effectiveTotal: number;
  matchedAmount: number;
  uniqueDonors: number;
  score: number;
  claimed: boolean;
}

export interface RoundContribution {
  contributor: string;
  projectId: number;
  amount: number;
  blockHeight: number;
}

export interface RoundSnapshot {
  id: number;
  title: string;
  description: string;
  organizer: string;
  mode: number;
  matchingPool: number;
  startBlock: number;
  endBlock: number;
  currentBlock: number;
  convictionMaxBPS: number;
  pairwiseM: number;
  maxCapBPS: number;
  status: string;
  unclaimedRemainder: number;
  remainderClaimed: boolean;
  projects: RoundProject[];
  contributions: RoundContribution[];
}

export interface SimulatorScenario {
  matchingPoolGnot: number;
  pairwiseMGnot: number;
  convictionMaxBPS: number;
  donationBlockRatioPct: number;
  whaleGnot: number;
  crowdDonors: number;
  crowdEachGnot: number;
  colluderEachGnot: number;
  collusionOverlapProjects: number;
}

export const WHALE_VS_CROWD_PRESET: SimulatorScenario = {
  matchingPoolGnot: 1000,
  pairwiseMGnot: 10,
  convictionMaxBPS: 0,
  donationBlockRatioPct: 80,
  whaleGnot: 100,
  crowdDonors: 10,
  crowdEachGnot: 10,
  colluderEachGnot: 50,
  collusionOverlapProjects: 2,
};

export function buildScenarioInputs(s: SimulatorScenario): {
  config: AllocationConfig;
  projectIds: bigint[];
  labels: string[];
  inputs: ContributionInput[];
} {
  const ugnot = 1_000_000n;
  const startBlock = 100n;
  const endBlock = 200n;
  const blockHeight = startBlock + BigInt(Math.round(s.donationBlockRatioPct));

  const projectIds = [1n, 2n, 3n, 4n];
  const labels = [
    "Whale Target",
    "Community Commons",
    "Collusion Ring A",
    "Collusion Ring B",
  ];
  const inputs: ContributionInput[] = [];

  if (s.whaleGnot > 0) {
    inputs.push({
      contributor: "whale-1",
      projectId: 1n,
      amount: BigInt(Math.round(s.whaleGnot)) * ugnot,
      blockHeight,
    });
  }

  for (let i = 1; i <= s.crowdDonors; i++) {
    if (s.crowdEachGnot > 0) {
      inputs.push({
        contributor: `crowd-${i}`,
        projectId: 2n,
        amount: BigInt(Math.round(s.crowdEachGnot)) * ugnot,
        blockHeight,
      });
    }
  }

  if (s.colluderEachGnot > 0) {
    const amt = BigInt(Math.round(s.colluderEachGnot)) * ugnot;
    inputs.push(
      { contributor: "colluder-1", projectId: 3n, amount: amt, blockHeight },
      { contributor: "colluder-2", projectId: 3n, amount: amt, blockHeight }
    );
    if (s.collusionOverlapProjects >= 2) {
      inputs.push(
        { contributor: "colluder-1", projectId: 4n, amount: amt, blockHeight },
        { contributor: "colluder-2", projectId: 4n, amount: amt, blockHeight }
      );
    }
  }

  return {
    config: {
      mode: MODE_PAIRWISE_QF,
      matchingPool: BigInt(Math.round(s.matchingPoolGnot)) * ugnot,
      startBlock,
      endBlock,
      convictionMaxBPS: BigInt(Math.round(s.convictionMaxBPS)),
      pairwiseM: BigInt(Math.max(1, Math.round(s.pairwiseMGnot))) * ugnot,
      maxCapBPS: 0n,
    },
    projectIds,
    labels,
    inputs,
  };
}

export const PREVIEW_ROUND_SNAPSHOT: RoundSnapshot = {
  id: 1,
  title: "SeedSquare Onyx Pilot Round",
  description:
    "Live benchmark round comparing single-whale, organic grassroots support, and coordinated pairs under Pairwise Anti-Collusion QF.",
  organizer: "g1organizer...seedsquare",
  mode: 1,
  matchingPool: 1_000_000_000,
  startBlock: 1_800_000,
  endBlock: 1_815_000,
  currentBlock: 1_806_000,
  convictionMaxBPS: 5000,
  pairwiseM: 10_000_000,
  maxCapBPS: 0,
  status: "Open",
  unclaimedRemainder: 0,
  remainderClaimed: false,
  projects: [
    {
      id: 1,
      owner: "g1builder_whale",
      payoutAddress: "g1builder_whale",
      title: "Apex Yield Vault",
      summary: "Backed by a single large capital holder.",
      repoURL: "https://github.com/seedsquare/demo-whale",
      approved: true,
      directTotal: 100_000_000,
      effectiveTotal: 130_000_000,
      matchedAmount: 0,
      uniqueDonors: 1,
      score: 0,
      claimed: false,
    },
    {
      id: 2,
      owner: "g1builder_crowd",
      payoutAddress: "g1builder_crowd",
      title: "Open Gno Indexer Kit",
      summary: "Community developer tooling backed by 10 independent builders.",
      repoURL: "https://github.com/seedsquare/demo-crowd",
      approved: true,
      directTotal: 100_000_000,
      effectiveTotal: 130_000_000,
      matchedAmount: 961_162_045,
      uniqueDonors: 10,
      score: 449_959_590,
      claimed: false,
    },
    {
      id: 3,
      owner: "g1builder_ring_a",
      payoutAddress: "g1builder_ring_a",
      title: "Mirror Farm Alpha",
      summary: "Funded by two accounts coordinating across multiple projects.",
      repoURL: "https://github.com/seedsquare/demo-ring-a",
      approved: true,
      directTotal: 100_000_000,
      effectiveTotal: 130_000_000,
      matchedAmount: 19_418_977,
      uniqueDonors: 2,
      score: 9_090_824,
      claimed: false,
    },
    {
      id: 4,
      owner: "g1builder_ring_b",
      payoutAddress: "g1builder_ring_b",
      title: "Mirror Farm Beta",
      summary: "Coordinated sister project penalised by pairwise overlap.",
      repoURL: "https://github.com/seedsquare/demo-ring-b",
      approved: true,
      directTotal: 100_000_000,
      effectiveTotal: 130_000_000,
      matchedAmount: 19_418_977,
      uniqueDonors: 2,
      score: 9_090_824,
      claimed: false,
    },
  ],
  contributions: [
    { contributor: "g1whale1", projectId: 1, amount: 100_000_000, blockHeight: 1_803_000 },
    ...Array.from({ length: 10 }, (_, idx) => ({
      contributor: `g1crowd${idx + 1}`,
      projectId: 2,
      amount: 10_000_000,
      blockHeight: 1_803_000,
    })),
    { contributor: "g1ring1", projectId: 3, amount: 50_000_000, blockHeight: 1_803_000 },
    { contributor: "g1ring2", projectId: 3, amount: 50_000_000, blockHeight: 1_803_000 },
    { contributor: "g1ring1", projectId: 4, amount: 50_000_000, blockHeight: 1_803_000 },
    { contributor: "g1ring2", projectId: 4, amount: 50_000_000, blockHeight: 1_803_000 },
  ],
};
