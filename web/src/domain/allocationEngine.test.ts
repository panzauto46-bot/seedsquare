import { describe, expect, it } from "vitest";
import {
  computeAllocation,
  computeConvictionWeight,
  isqrt,
  MODE_PAIRWISE_QF,
  MODE_STANDARD_QF,
  mulDiv,
  SCALE,
  type AllocationConfig,
  type ContributionInput,
} from "./allocationEngine";

describe("allocationEngine parity with p/qfmath", () => {
  it("matches ISqrt boundaries identically", () => {
    expect(isqrt(0n)).toBe(0n);
    expect(isqrt(1n)).toBe(1n);
    expect(isqrt(3n)).toBe(1n);
    expect(isqrt(9n)).toBe(3n);
    expect(isqrt(10n)).toBe(3n);
    expect(isqrt(1_000_000_000_000n)).toBe(1_000_000n);
    expect(isqrt((1n << 64n) - 1n)).toBe(4_294_967_295n);
  });

  it("matches MulDiv scaling without overflow", () => {
    expect(mulDiv(100_000_000_000n, 1_500_000n, SCALE)).toBe(150_000_000_000n);
    const big = 1_000_000_000_000_000n;
    expect(mulDiv(big, big, big)).toBe(big);
    expect(() => mulDiv(10n, 5n, 0n)).toThrow();
  });

  it("computes identical conviction boost multipliers", () => {
    const cfg: AllocationConfig = {
      mode: MODE_PAIRWISE_QF,
      matchingPool: 1_000_000_000n,
      startBlock: 100n,
      endBlock: 200n,
      convictionMaxBPS: 5000n,
      pairwiseM: 10_000_000n,
      maxCapBPS: 0n,
    };
    expect(computeConvictionWeight(100n, cfg)).toBe(1_500_000n);
    expect(computeConvictionWeight(150n, cfg)).toBe(1_250_000n);
    expect(computeConvictionWeight(200n, cfg)).toBe(1_000_000n);
    expect(computeConvictionWeight(250n, cfg)).toBe(1_000_000n);
  });

  it("matches exact Whale vs Crowd vs Collusion golden integers from qfmath_test.gno", () => {
    const cfg: AllocationConfig = {
      mode: MODE_PAIRWISE_QF,
      matchingPool: 1_000_000_000n,
      startBlock: 100n,
      endBlock: 200n,
      convictionMaxBPS: 0n,
      pairwiseM: 10_000_000n,
      maxCapBPS: 0n,
    };

    const inputs: ContributionInput[] = [
      { contributor: "whale", projectId: 1n, amount: 100_000_000n, blockHeight: 120n },
      ...Array.from({ length: 10 }, (_, idx) => ({
        contributor: `crowd${idx + 1}`,
        projectId: 2n,
        amount: 10_000_000n,
        blockHeight: 120n,
      })),
      { contributor: "colluderA", projectId: 3n, amount: 50_000_000n, blockHeight: 120n },
      { contributor: "colluderB", projectId: 3n, amount: 50_000_000n, blockHeight: 120n },
      { contributor: "colluderA", projectId: 4n, amount: 50_000_000n, blockHeight: 120n },
      { contributor: "colluderB", projectId: 4n, amount: 50_000_000n, blockHeight: 120n },
    ];

    const out = computeAllocation(cfg, [1n, 2n, 3n, 4n], inputs);
    expect(out.results[0].matchedAmount).toBe(0n);
    expect(out.results[1].matchedAmount).toBe(961_162_045n);
    expect(out.results[2].matchedAmount).toBe(19_418_977n);
    expect(out.results[3].matchedAmount).toBe(19_418_977n);
    expect(out.unclaimedRemainder).toBe(1n);

    const stdOut = computeAllocation({ ...cfg, mode: MODE_STANDARD_QF }, [1n, 2n, 3n, 4n], inputs);
    expect(out.results[2].matchedAmount < stdOut.results[2].matchedAmount).toBe(true);
    expect(out.results[1].matchedAmount > stdOut.results[1].matchedAmount).toBe(true);
  });

  it("preserves split-wallet invariance", () => {
    const cfg: AllocationConfig = {
      mode: MODE_PAIRWISE_QF,
      matchingPool: 1_000_000_000n,
      startBlock: 100n,
      endBlock: 200n,
      convictionMaxBPS: 0n,
      pairwiseM: 10_000_000n,
      maxCapBPS: 0n,
    };
    const single = computeAllocation(cfg, [1n], [
      { contributor: "alice", projectId: 1n, amount: 10_000_000n, blockHeight: 150n },
      { contributor: "bob", projectId: 1n, amount: 10_000_000n, blockHeight: 150n },
    ]);
    const split = computeAllocation(cfg, [1n], [
      { contributor: "alice", projectId: 1n, amount: 2_000_000n, blockHeight: 150n },
      { contributor: "alice", projectId: 1n, amount: 3_000_000n, blockHeight: 150n },
      { contributor: "alice", projectId: 1n, amount: 5_000_000n, blockHeight: 150n },
      { contributor: "bob", projectId: 1n, amount: 10_000_000n, blockHeight: 150n },
    ]);
    expect(single.results[0].score).toBe(split.results[0].score);
    expect(single.results[0].matchedAmount).toBe(split.results[0].matchedAmount);
  });

  it("handles zero-pool and cap redistribution cleanly", () => {
    const zeroOut = computeAllocation(
      {
        mode: MODE_PAIRWISE_QF,
        matchingPool: 500_000_000n,
        startBlock: 100n,
        endBlock: 100n,
        convictionMaxBPS: 5000n,
        pairwiseM: 10_000_000n,
        maxCapBPS: 0n,
      },
      [1n],
      []
    );
    expect(zeroOut.results[0].matchedAmount).toBe(0n);
    expect(zeroOut.unclaimedRemainder).toBe(500_000_000n);

    const capped = computeAllocation(
      {
        mode: MODE_PAIRWISE_QF,
        matchingPool: 1_000_000_000n,
        startBlock: 100n,
        endBlock: 200n,
        convictionMaxBPS: 0n,
        pairwiseM: 10_000_000n,
        maxCapBPS: 4000n,
      },
      [1n, 2n, 3n],
      [
        { contributor: "c1", projectId: 1n, amount: 10_000_000n, blockHeight: 120n },
        { contributor: "c2", projectId: 1n, amount: 10_000_000n, blockHeight: 120n },
        { contributor: "c3", projectId: 1n, amount: 10_000_000n, blockHeight: 120n },
        { contributor: "c4", projectId: 1n, amount: 10_000_000n, blockHeight: 120n },
        { contributor: "d1", projectId: 2n, amount: 5_000_000n, blockHeight: 120n },
        { contributor: "d2", projectId: 2n, amount: 5_000_000n, blockHeight: 120n },
        { contributor: "e1", projectId: 3n, amount: 5_000_000n, blockHeight: 120n },
        { contributor: "e2", projectId: 3n, amount: 5_000_000n, blockHeight: 120n },
      ]
    );
    const total = capped.results.reduce((acc, r) => acc + r.matchedAmount, 0n);
    expect(capped.results[0].matchedAmount <= 400_000_000n).toBe(true);
    expect(total + capped.unclaimedRemainder).toBe(1_000_000_000n);
  });
});
