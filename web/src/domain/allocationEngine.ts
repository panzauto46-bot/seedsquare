export const SCALE = 1_000_000n;
export const BPS_DENOMINATOR = 10_000n;
export const MODE_STANDARD_QF = 0;
export const MODE_PAIRWISE_QF = 1;

export interface AllocationConfig {
  mode: number;
  matchingPool: bigint;
  startBlock: bigint;
  endBlock: bigint;
  convictionMaxBPS: bigint;
  pairwiseM: bigint;
  maxCapBPS: bigint;
}

export interface ContributionInput {
  contributor: string;
  projectId: bigint;
  amount: bigint;
  blockHeight: bigint;
}

export interface ProjectResult {
  projectId: bigint;
  directTotal: bigint;
  effectiveTotal: bigint;
  uniqueContributors: number;
  score: bigint;
  matchedAmount: bigint;
}

export interface AllocationOutput {
  results: ProjectResult[];
  unclaimedRemainder: bigint;
}

export function isqrt(n: bigint): bigint {
  if (n < 0n) {
    throw new Error("qfmath: square root of negative integer");
  }
  if (n < 2n) {
    return n;
  }
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}

export function mulDiv(a: bigint, b: bigint, d: bigint): bigint {
  if (d === 0n) {
    throw new Error("qfmath: division by zero");
  }
  if (a === 0n || b === 0n) {
    return 0n;
  }
  return (a * b) / d;
}

export function computeConvictionWeight(blockHeight: bigint, cfg: AllocationConfig): bigint {
  if (cfg.convictionMaxBPS <= 0n || cfg.endBlock <= cfg.startBlock || blockHeight >= cfg.endBlock) {
    return SCALE;
  }
  const clamped = blockHeight < cfg.startBlock ? cfg.startBlock : blockHeight;
  const duration = cfg.endBlock - cfg.startBlock;
  const remaining = cfg.endBlock - clamped;
  const maxBonus = mulDiv(cfg.convictionMaxBPS, SCALE, BPS_DENOMINATOR);
  const bonus = mulDiv(maxBonus, remaining, duration);
  return SCALE + bonus;
}

interface DonorBucket {
  contributor: string;
  direct: bigint;
  effective: bigint;
  root: bigint;
}

interface ProjectBucket {
  projectId: bigint;
  direct: bigint;
  effective: bigint;
  donors: DonorBucket[];
  donorMap: Map<string, DonorBucket>;
}

export function computeAllocation(
  cfg: AllocationConfig,
  projectIds: bigint[],
  inputs: ContributionInput[]
): AllocationOutput {
  if (cfg.matchingPool < 0n || cfg.convictionMaxBPS < 0n || cfg.maxCapBPS < 0n || cfg.maxCapBPS > BPS_DENOMINATOR) {
    throw new Error("qfmath: invalid allocation configuration");
  }
  if (cfg.mode !== MODE_STANDARD_QF && cfg.mode !== MODE_PAIRWISE_QF) {
    throw new Error("qfmath: invalid allocation mode");
  }
  if (cfg.mode === MODE_PAIRWISE_QF && cfg.pairwiseM <= 0n) {
    throw new Error("qfmath: invalid pairwiseM");
  }
  if (projectIds.length === 0) {
    return { results: [], unclaimedRemainder: cfg.matchingPool };
  }

  const buckets: ProjectBucket[] = [];
  const byId = new Map<bigint, ProjectBucket>();
  for (const pid of projectIds) {
    const bucket: ProjectBucket = {
      projectId: pid,
      direct: 0n,
      effective: 0n,
      donors: [],
      donorMap: new Map(),
    };
    buckets.push(bucket);
    byId.set(pid, bucket);
  }

  for (const input of inputs) {
    if (input.amount < 0n) {
      throw new Error("qfmath: negative contribution amount");
    }
    if (input.amount === 0n || !input.contributor) {
      continue;
    }
    const bucket = byId.get(input.projectId);
    if (!bucket) {
      continue;
    }
    const weight = computeConvictionWeight(input.blockHeight, cfg);
    const eff = mulDiv(input.amount, weight, SCALE);

    let donor = bucket.donorMap.get(input.contributor);
    if (!donor) {
      donor = { contributor: input.contributor, direct: 0n, effective: 0n, root: 0n };
      bucket.donorMap.set(input.contributor, donor);
      bucket.donors.push(donor);
    }
    donor.direct += input.amount;
    donor.effective += eff;
    bucket.direct += input.amount;
    bucket.effective += eff;
  }

  for (const b of buckets) {
    for (const d of b.donors) {
      d.root = isqrt(d.effective);
    }
  }

  const scores =
    cfg.mode === MODE_STANDARD_QF
      ? computeStandardScores(buckets)
      : computePairwiseScores(buckets, cfg.pairwiseM);

  const { matched, remainder } = distributePool(cfg.matchingPool, scores, cfg.maxCapBPS);
  const results: ProjectResult[] = buckets.map((b, idx) => ({
    projectId: b.projectId,
    directTotal: b.direct,
    effectiveTotal: b.effective,
    uniqueContributors: b.donors.length,
    score: scores[idx],
    matchedAmount: matched[idx],
  }));

  return { results, unclaimedRemainder: remainder };
}

function computeStandardScores(buckets: ProjectBucket[]): bigint[] {
  return buckets.map((b) => {
    if (b.donors.length < 2) {
      return 0n;
    }
    let score = 0n;
    for (let i = 0; i < b.donors.length; i++) {
      for (let j = i + 1; j < b.donors.length; j++) {
        score += b.donors[i].root * b.donors[j].root * 2n;
      }
    }
    return score;
  });
}

function pairKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

function computePairwiseScores(buckets: ProjectBucket[], pairwiseM: bigint): bigint[] {
  const donorIds = new Map<string, number>();
  let donorCount = 0;
  for (const b of buckets) {
    for (const d of b.donors) {
      if (!donorIds.has(d.contributor)) {
        donorIds.set(d.contributor, donorCount++);
      }
    }
  }
  if (donorCount < 2) {
    return buckets.map(() => 0n);
  }

  const overlap = new Map<string, bigint>();
  for (const b of buckets) {
    if (b.donors.length < 2) {
      continue;
    }
    for (let i = 0; i < b.donors.length; i++) {
      const idA = donorIds.get(b.donors[i].contributor)!;
      for (let j = i + 1; j < b.donors.length; j++) {
        const idB = donorIds.get(b.donors[j].contributor)!;
        const key = pairKey(idA, idB);
        overlap.set(key, (overlap.get(key) ?? 0n) + b.donors[i].root * b.donors[j].root);
      }
    }
  }

  return buckets.map((b) => {
    if (b.donors.length < 2) {
      return 0n;
    }
    let score = 0n;
    for (let i = 0; i < b.donors.length; i++) {
      const idA = donorIds.get(b.donors[i].contributor)!;
      for (let j = i + 1; j < b.donors.length; j++) {
        const idB = donorIds.get(b.donors[j].contributor)!;
        const pOverlap = overlap.get(pairKey(idA, idB)) ?? 0n;
        const kScaled = mulDiv(pairwiseM, SCALE, pairwiseM + pOverlap);
        const pairRoot = b.donors[i].root * b.donors[j].root;
        score += mulDiv(kScaled, pairRoot, SCALE) * 2n;
      }
    }
    return score;
  });
}

function distributePool(
  pool: bigint,
  scores: bigint[],
  maxCapBPS: bigint
): { matched: bigint[]; remainder: bigint } {
  const matched = scores.map(() => 0n);
  if (pool === 0n) {
    return { matched, remainder: 0n };
  }
  const totalScore = scores.reduce((acc, s) => acc + s, 0n);
  if (totalScore === 0n) {
    return { matched, remainder: pool };
  }

  const capAmt = maxCapBPS > 0n ? mulDiv(pool, maxCapBPS, BPS_DENOMINATOR) : pool;
  const capped = scores.map(() => false);
  let remainingPool = pool;

  for (let iter = 0; iter < 3 && remainingPool > 0n; iter++) {
    let activeScore = 0n;
    for (let i = 0; i < scores.length; i++) {
      if (!capped[i]) {
        activeScore += scores[i];
      }
    }
    if (activeScore === 0n) {
      break;
    }

    let allocatedThisPass = 0n;
    let hitCap = false;
    for (let i = 0; i < scores.length; i++) {
      if (capped[i] || scores[i] === 0n) {
        continue;
      }
      const share = mulDiv(remainingPool, scores[i], activeScore);
      if (matched[i] + share >= capAmt) {
        const delta = capAmt - matched[i];
        matched[i] = capAmt;
        capped[i] = true;
        allocatedThisPass += delta;
        hitCap = true;
      } else {
        matched[i] += share;
        allocatedThisPass += share;
      }
    }
    remainingPool -= allocatedThisPass;
    if (!hitCap) {
      break;
    }
  }

  const sumMatched = matched.reduce((acc, m) => acc + m, 0n);
  return { matched, remainder: pool - sumMatched };
}
