package qfmath

import (
	"testing"

	"gno.land/p/nt/uassert/v0"
)

func TestISqrtBoundaries(t *testing.T) {
	uassert.Equal(t, uint64(0), ISqrt(0))
	uassert.Equal(t, uint64(1), ISqrt(1))
	uassert.Equal(t, uint64(1), ISqrt(3))
	uassert.Equal(t, uint64(3), ISqrt(9))
	uassert.Equal(t, uint64(3), ISqrt(10))
	uassert.Equal(t, uint64(1_000_000), ISqrt(1_000_000_000_000))
	uassert.Equal(t, uint64(4_294_967_295), ISqrt(^uint64(0)))
}

func TestMulDivBasicAndOverflowSafe(t *testing.T) {
	v, err := MulDiv(100_000_000_000, 1_500_000, 1_000_000)
	uassert.NoError(t, err)
	uassert.Equal(t, uint64(150_000_000_000), v)

	// 10^15 * 10^15 / 10^15 would overflow naive uint64 multiplication.
	bigVal := uint64(1_000_000_000_000_000)
	got, err := MulDiv(bigVal, bigVal, bigVal)
	uassert.NoError(t, err)
	uassert.Equal(t, bigVal, got)

	_, err = MulDiv(10, 5, 0)
	uassert.Error(t, err)
}

func TestZeroDivisorsAndEmptyRounds(t *testing.T) {
	cfg := Config{
		Mode:             ModePairwiseQF,
		MatchingPool:     500_000_000,
		StartBlock:       100,
		EndBlock:         100, // zero duration must not divide by zero
		ConvictionMaxBPS: 5000,
		PairwiseM:        10_000_000,
	}
	res, rem, err := ComputeAllocation(cfg, []uint64{1, 2}, nil)
	uassert.NoError(t, err)
	uassert.Equal(t, 2, len(res))
	uassert.Equal(t, int64(0), res[0].MatchedAmount)
	uassert.Equal(t, int64(0), res[1].MatchedAmount)
	uassert.Equal(t, int64(500_000_000), rem)

	// Zero matching pool must not divide by zero.
	cfg.MatchingPool = 0
	res, rem, err = ComputeAllocation(cfg, []uint64{1}, []ContributionInput{
		{Contributor: "alice", ProjectID: 1, Amount: 1_000_000, BlockHeight: 100},
	})
	uassert.NoError(t, err)
	uassert.Equal(t, int64(0), res[0].MatchedAmount)
	uassert.Equal(t, int64(0), rem)
}

func TestSingleDonorImmunity(t *testing.T) {
	cfg := Config{
		Mode:         ModePairwiseQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
		PairwiseM:    10_000_000,
	}
	inputs := []ContributionInput{
		{Contributor: "whale", ProjectID: 1, Amount: 100_000_000, BlockHeight: 120},
	}
	res, rem, err := ComputeAllocation(cfg, []uint64{1}, inputs)
	uassert.NoError(t, err)
	uassert.Equal(t, 1, res[0].UniqueContributors)
	uassert.Equal(t, uint64(0), res[0].Score)
	uassert.Equal(t, int64(0), res[0].MatchedAmount)
	uassert.Equal(t, int64(1_000_000_000), rem)
}

func TestSplitWalletInvariance(t *testing.T) {
	cfg := Config{
		Mode:         ModePairwiseQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
		PairwiseM:    10_000_000,
	}
	singleTx := []ContributionInput{
		{Contributor: "alice", ProjectID: 1, Amount: 10_000_000, BlockHeight: 150},
		{Contributor: "bob", ProjectID: 1, Amount: 10_000_000, BlockHeight: 150},
	}
	splitTx := []ContributionInput{
		{Contributor: "alice", ProjectID: 1, Amount: 2_000_000, BlockHeight: 150},
		{Contributor: "alice", ProjectID: 1, Amount: 3_000_000, BlockHeight: 150},
		{Contributor: "alice", ProjectID: 1, Amount: 5_000_000, BlockHeight: 150},
		{Contributor: "bob", ProjectID: 1, Amount: 10_000_000, BlockHeight: 150},
	}

	resSingle, rem1, err := ComputeAllocation(cfg, []uint64{1}, singleTx)
	uassert.NoError(t, err)
	resSplit, rem2, err := ComputeAllocation(cfg, []uint64{1}, splitTx)
	uassert.NoError(t, err)

	uassert.Equal(t, resSingle[0].DirectTotal, resSplit[0].DirectTotal)
	uassert.Equal(t, resSingle[0].UniqueContributors, resSplit[0].UniqueContributors)
	uassert.Equal(t, resSingle[0].Score, resSplit[0].Score)
	uassert.Equal(t, resSingle[0].MatchedAmount, resSplit[0].MatchedAmount)
	uassert.Equal(t, rem1, rem2)
}

func TestConvictionBoostWeights(t *testing.T) {
	cfg := Config{
		StartBlock:       100,
		EndBlock:         200,
		ConvictionMaxBPS: 5000, // +50% max at StartBlock
	}
	uassert.Equal(t, uint64(1_500_000), ComputeConvictionWeight(100, cfg))
	uassert.Equal(t, uint64(1_250_000), ComputeConvictionWeight(150, cfg))
	uassert.Equal(t, uint64(1_000_000), ComputeConvictionWeight(200, cfg))
	uassert.Equal(t, uint64(1_000_000), ComputeConvictionWeight(250, cfg))

	cfg.ConvictionMaxBPS = 0
	uassert.Equal(t, uint64(1_000_000), ComputeConvictionWeight(100, cfg))
}

func TestLargeUgnotOverflowBoundary(t *testing.T) {
	cfg := Config{
		Mode:             ModePairwiseQF,
		MatchingPool:     500_000_000_000, // 500,000 GNOT
		StartBlock:       100,
		EndBlock:         200,
		ConvictionMaxBPS: 5000,
		PairwiseM:        10_000_000_000,
	}
	// 100,000 GNOT each: naive c_i * c_j = 10^22 > MaxUint64.
	inputs := []ContributionInput{
		{Contributor: "whale1", ProjectID: 1, Amount: 100_000_000_000, BlockHeight: 100},
		{Contributor: "whale2", ProjectID: 1, Amount: 100_000_000_000, BlockHeight: 150},
	}
	res, rem, err := ComputeAllocation(cfg, []uint64{1}, inputs)
	uassert.NoError(t, err)
	uassert.Equal(t, int64(500_000_000_000), res[0].MatchedAmount+rem)
	uassert.True(t, res[0].MatchedAmount > 0)
}

func TestWhaleVsCrowdVsCollusionBenchmark(t *testing.T) {
	cfg := Config{
		Mode:             ModePairwiseQF,
		MatchingPool:     1_000_000_000, // 1,000 GNOT
		StartBlock:       100,
		EndBlock:         200,
		ConvictionMaxBPS: 0,
		PairwiseM:        10_000_000, // 10 GNOT
		MaxCapBPS:        0,
	}
	inputs := []ContributionInput{
		// Project 1: 1 Whale @ 100 GNOT
		{Contributor: "whale", ProjectID: 1, Amount: 100_000_000, BlockHeight: 120},
		// Project 2: 10 Crowd donors @ 10 GNOT each (only fund Project 2)
		{Contributor: "crowd1", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd2", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd3", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd4", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd5", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd6", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd7", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd8", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd9", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "crowd10", ProjectID: 2, Amount: 10_000_000, BlockHeight: 120},
		// Projects 3 & 4: 2 Colluding accounts @ 50 GNOT each on both 3 and 4
		{Contributor: "colluderA", ProjectID: 3, Amount: 50_000_000, BlockHeight: 120},
		{Contributor: "colluderB", ProjectID: 3, Amount: 50_000_000, BlockHeight: 120},
		{Contributor: "colluderA", ProjectID: 4, Amount: 50_000_000, BlockHeight: 120},
		{Contributor: "colluderB", ProjectID: 4, Amount: 50_000_000, BlockHeight: 120},
	}

	res, rem, err := ComputeAllocation(cfg, []uint64{1, 2, 3, 4}, inputs)
	uassert.NoError(t, err)
	uassert.Equal(t, int64(0), res[0].MatchedAmount)
	uassert.Equal(t, int64(961_162_045), res[1].MatchedAmount)
	uassert.Equal(t, int64(19_418_977), res[2].MatchedAmount)
	uassert.Equal(t, int64(19_418_977), res[3].MatchedAmount)
	uassert.Equal(t, int64(1), rem)

	// Compare against Standard QF on the exact same inputs.
	cfgStd := cfg
	cfgStd.Mode = ModeStandardQF
	resStd, _, err := ComputeAllocation(cfgStd, []uint64{1, 2, 3, 4}, inputs)
	uassert.NoError(t, err)
	// Pairwise penalty strictly reduces colluder share vs Standard QF.
	uassert.True(t, res[2].MatchedAmount < resStd[2].MatchedAmount)
	uassert.True(t, res[1].MatchedAmount > resStd[1].MatchedAmount)
}

func TestCapRedistributionAndConservation(t *testing.T) {
	cfg := Config{
		Mode:         ModePairwiseQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
		PairwiseM:    10_000_000,
		MaxCapBPS:    4000, // max 40% = 400_000_000 ugnot per project
	}
	inputs := []ContributionInput{
		{Contributor: "c1", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "c2", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "c3", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "c4", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "d1", ProjectID: 2, Amount: 5_000_000, BlockHeight: 120},
		{Contributor: "d2", ProjectID: 2, Amount: 5_000_000, BlockHeight: 120},
		{Contributor: "e1", ProjectID: 3, Amount: 5_000_000, BlockHeight: 120},
		{Contributor: "e2", ProjectID: 3, Amount: 5_000_000, BlockHeight: 120},
	}
	res, rem, err := ComputeAllocation(cfg, []uint64{1, 2, 3}, inputs)
	uassert.NoError(t, err)

	var totalMatched int64
	for _, r := range res {
		uassert.True(t, r.MatchedAmount <= 400_000_000)
		uassert.True(t, r.MatchedAmount >= 0)
		totalMatched += r.MatchedAmount
	}
	uassert.True(t, totalMatched <= cfg.MatchingPool)
	uassert.Equal(t, cfg.MatchingPool, totalMatched+rem)
}

func TestAntiCollusionMonotonicity(t *testing.T) {
	cfg := Config{
		Mode:         ModePairwiseQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
		PairwiseM:    10_000_000,
	}
	baseInputs := []ContributionInput{
		{Contributor: "a", ProjectID: 1, Amount: 25_000_000, BlockHeight: 120},
		{Contributor: "b", ProjectID: 1, Amount: 25_000_000, BlockHeight: 120},
	}
	r1, _, err := ComputeAllocation(cfg, []uint64{1, 2}, baseInputs)
	uassert.NoError(t, err)

	withSecondOverlap := append(baseInputs,
		ContributionInput{Contributor: "a", ProjectID: 2, Amount: 25_000_000, BlockHeight: 120},
		ContributionInput{Contributor: "b", ProjectID: 2, Amount: 25_000_000, BlockHeight: 120},
	)
	r2, _, err := ComputeAllocation(cfg, []uint64{1, 2}, withSecondOverlap)
	uassert.NoError(t, err)

	// Shared overlap on project 2 strictly lowers project 1's pairwise score.
	uassert.True(t, r2[0].Score < r1[0].Score)
}

func TestInvalidConfigAndNegativeInputs(t *testing.T) {
	_, _, err := ComputeAllocation(Config{Mode: 9}, []uint64{1}, nil)
	uassert.Error(t, err)

	_, _, err = ComputeAllocation(Config{Mode: ModePairwiseQF, PairwiseM: 0}, []uint64{1}, nil)
	uassert.Error(t, err)

	_, _, err = ComputeAllocation(Config{Mode: ModeStandardQF, MatchingPool: -1}, []uint64{1}, nil)
	uassert.Error(t, err)

	_, _, err = ComputeAllocation(Config{Mode: ModeStandardQF, MaxCapBPS: 10001}, []uint64{1}, nil)
	uassert.Error(t, err)

	_, _, err = ComputeAllocation(
		Config{Mode: ModeStandardQF, MatchingPool: 1000},
		[]uint64{1},
		[]ContributionInput{{Contributor: "a", ProjectID: 1, Amount: -5, BlockHeight: 100}},
	)
	uassert.Error(t, err)
}

func TestProjectOrderIndependence(t *testing.T) {
	cfg := Config{
		Mode:         ModePairwiseQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
		PairwiseM:    10_000_000,
	}
	inputs := []ContributionInput{
		{Contributor: "u1", ProjectID: 10, Amount: 5_000_000, BlockHeight: 110},
		{Contributor: "u2", ProjectID: 10, Amount: 5_000_000, BlockHeight: 150},
		{Contributor: "u3", ProjectID: 20, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "u4", ProjectID: 20, Amount: 10_000_000, BlockHeight: 120},
	}
	resA, remA, err := ComputeAllocation(cfg, []uint64{10, 20}, inputs)
	uassert.NoError(t, err)
	resB, remB, err := ComputeAllocation(cfg, []uint64{20, 10}, inputs)
	uassert.NoError(t, err)

	uassert.Equal(t, resA[0].MatchedAmount, resB[1].MatchedAmount)
	uassert.Equal(t, resA[1].MatchedAmount, resB[0].MatchedAmount)
	uassert.Equal(t, remA, remB)
}

func TestStandardQFExactValues(t *testing.T) {
	cfg := Config{
		Mode:         ModeStandardQF,
		MatchingPool: 1_000_000_000,
		StartBlock:   100,
		EndBlock:     200,
	}
	inputs := []ContributionInput{
		{Contributor: "a", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "b", ProjectID: 1, Amount: 10_000_000, BlockHeight: 120},
		{Contributor: "c", ProjectID: 2, Amount: 40_000_000, BlockHeight: 120},
		{Contributor: "d", ProjectID: 2, Amount: 40_000_000, BlockHeight: 120},
	}
	res, rem, err := ComputeAllocation(cfg, []uint64{1, 2}, inputs)
	uassert.NoError(t, err)
	// Project 1 score = 2 * 3162^2 = 19_996_488
	// Project 2 score = 2 * 6324^2 = 79_985_952
	uassert.Equal(t, uint64(19_996_488), res[0].Score)
	uassert.Equal(t, uint64(79_985_952), res[1].Score)
	uassert.Equal(t, cfg.MatchingPool, res[0].MatchedAmount+res[1].MatchedAmount+rem)
}

func TestMultiBlockConvictionAggregation(t *testing.T) {
	cfg := Config{
		Mode:             ModeStandardQF,
		MatchingPool:     100_000_000,
		StartBlock:       100,
		EndBlock:         200,
		ConvictionMaxBPS: 5000,
	}
	inputs := []ContributionInput{
		// Early tx (1.5x) + late tx (1.0x) by same donor
		{Contributor: "alice", ProjectID: 1, Amount: 10_000_000, BlockHeight: 100},
		{Contributor: "alice", ProjectID: 1, Amount: 10_000_000, BlockHeight: 200},
		{Contributor: "bob", ProjectID: 1, Amount: 20_000_000, BlockHeight: 200},
	}
	res, _, err := ComputeAllocation(cfg, []uint64{1}, inputs)
	uassert.NoError(t, err)
	uassert.Equal(t, int64(40_000_000), res[0].DirectTotal)
	uassert.Equal(t, int64(45_000_000), res[0].EffectiveTotal) // 15M + 10M + 20M
	uassert.Equal(t, 2, res[0].UniqueContributors)
}

