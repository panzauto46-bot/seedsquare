package seedsquare

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/p/seedsquare/qfmath"
)

var (
	orgAddr   = testutils.TestAddress("organizer")
	whaleAddr = testutils.TestAddress("whale")
	crowd1    = testutils.TestAddress("crowd1")
	crowd2    = testutils.TestAddress("crowd2")
	crowd3    = testutils.TestAddress("crowd3")
	builder1  = testutils.TestAddress("builder1")
	builder2  = testutils.TestAddress("builder2")
	outsider  = testutils.TestAddress("outsider")
)

func setupFreshRealm(height int64) {
	initStorage()
	testing.SetHeight(height)
	pkgAddr := chain.PackageAddress("gno.land/r/seedsquare/seedsquare")
	testing.IssueCoins(pkgAddr, chain.Coins{{"ugnot", 10_000_000_000}})
}

func createDefaultRound(cur realm, pool int64, duration int64) uint64 {
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	testing.SetOriginSend(chain.Coins{{"ugnot", pool}})
	return CreateRound(
		cross(cur),
		"SeedSquare Round #1",
		"Anti-collusion public goods funding round",
		qfmath.ModePairwiseQF,
		duration,
		0,
		10_000_000,
		0,
	)
}

func TestCreateRoundValidation(cur realm, t *testing.T) {
	setupFreshRealm(100)

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	testing.SetOriginSend(nil)
	uassert.AbortsWithMessage(t, cur, "matching pool ugnot must be > 0", func() {
		CreateRound(cross(cur), "Empty", "Desc", qfmath.ModePairwiseQF, 50, 0, 10_000_000, 0)
	})

	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	uassert.AbortsWithMessage(t, cur, "duration must be >= 10 blocks", func() {
		CreateRound(cross(cur), "Short", "Desc", qfmath.ModePairwiseQF, 5, 0, 10_000_000, 0)
	})

	rid := createDefaultRound(cur, 1_000_000_000, 100)
	uassert.Equal(t, uint64(1), rid)
	uassert.Equal(t, uint64(1), GetRoundCount())
}

func TestRegisterAndApproveAuthorization(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 100)

	testing.SetRealm(testing.NewUserRealm(builder1))
	uassert.AbortsWithMessage(t, cur, "invalid project title length", func() {
		RegisterProject(cross(cur), rid, builder1, "", "Summary", "https://github.com/a/b")
	})

	pid := RegisterProject(cross(cur), rid, builder1, `Crowd <Hero> & "Co"`, "Open source tool", "https://github.com/a/b")
	uassert.Equal(t, uint64(1), pid)

	testing.SetRealm(testing.NewUserRealm(outsider))
	uassert.AbortsWithMessage(t, cur, "only round organizer can approve projects", func() {
		ApproveProject(cross(cur), rid, pid, true)
	})

	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	uassert.AbortsWithMessage(t, cur, "project is not approved", func() {
		Contribute(cross(cur), rid, pid)
	})

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)
}

func TestContributeBoundaryAndMinAmount(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 50) // EndBlock = 150

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, "Project One", "Summary", "https://github.com/a/b")
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 99_999}})
	uassert.AbortsWithMessage(t, cur, "minimum contribution is 100000 ugnot", func() {
		Contribute(cross(cur), rid, pid)
	})

	testing.SetHeight(150)
	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	Contribute(cross(cur), rid, pid)
	uassert.Equal(t, int64(1_000_000), GetUserContribution(rid, crowd1))

	testing.SetHeight(151)
	testing.SetRealm(testing.NewUserRealm(crowd2))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	uassert.AbortsWithMessage(t, cur, "round contribution period has ended", func() {
		Contribute(cross(cur), rid, pid)
	})
}

func TestFinalizePrematureAndPullPayoutCEI(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 1_000_000_000, 50) // EndBlock = 150

	testing.SetRealm(testing.NewUserRealm(builder1))
	pWhale := RegisterProject(cross(cur), rid, builder1, "Whale Project", "Funded by whale", "https://github.com/a/w")
	testing.SetRealm(testing.NewUserRealm(builder2))
	pCrowd := RegisterProject(cross(cur), rid, builder2, "Crowd Project", "Funded by crowd", "https://github.com/a/c")

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pWhale, true)
	ApproveProject(cross(cur), rid, pCrowd, true)

	testing.SetHeight(120)
	testing.SetRealm(testing.NewUserRealm(whaleAddr))
	testing.SetOriginSend(chain.Coins{{"ugnot", 100_000_000}})
	Contribute(cross(cur), rid, pWhale)

	for _, d := range []address{crowd1, crowd2, crowd3} {
		testing.SetRealm(testing.NewUserRealm(d))
		testing.SetOriginSend(chain.Coins{{"ugnot", 10_000_000}})
		Contribute(cross(cur), rid, pCrowd)
	}

	testing.SetHeight(150)
	testing.SetRealm(testing.NewUserRealm(outsider))
	uassert.AbortsWithMessage(t, cur, "round has not ended yet", func() {
		FinalizeRound(cross(cur), rid)
	})

	testing.SetHeight(151)
	FinalizeRound(cross(cur), rid)

	uassert.False(t, IsProjectFunded(rid, pWhale))
	uassert.True(t, IsProjectFunded(rid, pCrowd))

	testing.SetRealm(testing.NewUserRealm(outsider))
	uassert.AbortsWithMessage(t, cur, "caller is not project owner or payout address", func() {
		ClaimPayout(cross(cur), rid, pCrowd)
	})

	testing.SetRealm(testing.NewUserRealm(builder2))
	ClaimPayout(cross(cur), rid, pCrowd)
	uassert.AbortsWithMessage(t, cur, "payout already claimed", func() {
		ClaimPayout(cross(cur), rid, pCrowd)
	})
}

func TestZeroMatchOrganizerRemainderClaim(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 20)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, "Solo Project", "Only one donor", "https://github.com/a/s")
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetHeight(110)
	testing.SetRealm(testing.NewUserRealm(whaleAddr))
	testing.SetOriginSend(chain.Coins{{"ugnot", 50_000_000}})
	Contribute(cross(cur), rid, pid)

	testing.SetHeight(121)
	FinalizeRound(cross(cur), rid)

	testing.SetRealm(testing.NewUserRealm(outsider))
	uassert.AbortsWithMessage(t, cur, "only round organizer can claim remainder", func() {
		ClaimOrganizerRemainder(cross(cur), rid)
	})

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ClaimOrganizerRemainder(cross(cur), rid)
	uassert.AbortsWithMessage(t, cur, "remainder already claimed", func() {
		ClaimOrganizerRemainder(cross(cur), rid)
	})
}

func TestTopUpAndCancelRound(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 200_000_000, 30)

	testing.SetRealm(testing.NewUserRealm(outsider))
	testing.SetOriginSend(chain.Coins{{"ugnot", 100_000_000}})
	TopUpMatchingPool(cross(cur), rid)

	jsonOut := GetRoundJSON(rid)
	uassert.True(t, strings.Contains(jsonOut, `"matchingPool":300000000`))

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	CancelRound(cross(cur), rid)
	jsonAfter := GetRoundJSON(rid)
	uassert.True(t, strings.Contains(jsonAfter, `"status":"Cancelled"`))
}

func TestQueryJSONAndRenderGnowebSVG(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 1_000_000_000, 40)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, `Safe <Tool>`, "Tests escaping", "https://github.com/a/b")
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetHeight(110)
	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 5_000_000}})
	Contribute(cross(cur), rid, pid)
	testing.SetRealm(testing.NewUserRealm(crowd2))
	testing.SetOriginSend(chain.Coins{{"ugnot", 5_000_000}})
	Contribute(cross(cur), rid, pid)

	hub := Render("")
	uassert.True(t, strings.Contains(hub, "SeedSquare"))
	uassert.True(t, strings.Contains(hub, "SeedSquare Round #1"))

	detail := Render("round/1")
	uassert.True(t, strings.Contains(detail, "data:image/svg+xml;base64,"))
	uassert.True(t, strings.Contains(detail, "Safe &lt;Tool&gt;"))
	uassert.False(t, strings.Contains(detail, "Safe <Tool>"))
}

func TestCreateRoundInvalidParamsPanic(cur realm, t *testing.T) {
	setupFreshRealm(100)
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})

	uassert.AbortsWithMessage(t, cur, "invalid allocation mode", func() {
		CreateRound(cross(cur), "Bad Mode", "Desc", 99, 20, 0, 10_000_000, 0)
	})
	uassert.AbortsWithMessage(t, cur, "pairwiseM must be > 0", func() {
		CreateRound(cross(cur), "Bad M", "Desc", qfmath.ModePairwiseQF, 20, 0, 0, 0)
	})
	uassert.AbortsWithMessage(t, cur, "maxCapBPS out of range", func() {
		CreateRound(cross(cur), "Bad Cap", "Desc", qfmath.ModeStandardQF, 20, 0, 0, 10_001)
	})
}

func TestRegisterProjectMaxLimitAndTooLongTitle(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 50)
	testing.SetRealm(testing.NewUserRealm(builder1))

	longTitle := strings.Repeat("x", MaxTitleLen+1)
	uassert.AbortsWithMessage(t, cur, "invalid project title length", func() {
		RegisterProject(cross(cur), rid, builder1, longTitle, "Summary", "")
	})

	for i := 0; i < MaxProjectsPerRound; i++ {
		RegisterProject(cross(cur), rid, builder1, "Project", "Valid summary", "")
	}
	uassert.AbortsWithMessage(t, cur, "max projects per round reached", func() {
		RegisterProject(cross(cur), rid, builder1, "Overflow", "Valid summary", "")
	})
}

func TestMultipleContributionsAggregatePerDonor(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 40)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, "Agg Project", "Desc", "")
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetHeight(110)
	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 400_000}})
	Contribute(cross(cur), rid, pid)
	testing.SetOriginSend(chain.Coins{{"ugnot", 600_000}})
	Contribute(cross(cur), rid, pid)

	uassert.Equal(t, int64(1_000_000), GetUserContribution(rid, crowd1))
	p := mustGetProject(pid)
	uassert.Equal(t, 1, p.UniqueDonors)
	uassert.Equal(t, int64(1_000_000), p.DirectTotal)
}

func TestClaimBeforeFinalizePanics(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 40)
	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, "Early Claim", "Desc", "")

	uassert.AbortsWithMessage(t, cur, "round is not finalized", func() {
		ClaimPayout(cross(cur), rid, pid)
	})
}

func TestCancelRoundWithDonationsPanics(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 40)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder1, "Active Project", "Desc", "")
	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	Contribute(cross(cur), rid, pid)

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	uassert.AbortsWithMessage(t, cur, "cannot cancel round with existing contributions", func() {
		CancelRound(cross(cur), rid)
	})
}

func TestPayoutAddressClaimAndQueries(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 1_000_000_000, 20)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pid := RegisterProject(cross(cur), rid, builder2, "Delegated Payout", "Desc", "https://github.com/a/b")
	owner, payout, ok := GetProjectAddresses(rid, pid)
	uassert.True(t, ok)
	uassert.Equal(t, builder1, owner)
	uassert.Equal(t, builder2, payout)
	uassert.Equal(t, "SeedSquare Round #1", GetRoundTitle(rid))

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	ApproveProject(cross(cur), rid, pid, true)

	testing.SetRealm(testing.NewUserRealm(crowd1))
	testing.SetOriginSend(chain.Coins{{"ugnot", 5_000_000}})
	Contribute(cross(cur), rid, pid)
	testing.SetRealm(testing.NewUserRealm(crowd2))
	testing.SetOriginSend(chain.Coins{{"ugnot", 5_000_000}})
	Contribute(cross(cur), rid, pid)

	testing.SetHeight(121)
	FinalizeRound(cross(cur), rid)

	testing.SetRealm(testing.NewUserRealm(builder2))
	ClaimPayout(cross(cur), rid, pid)
	uassert.True(t, mustGetProject(pid).Claimed)
}

func TestDoubleFinalizePanics(cur realm, t *testing.T) {
	setupFreshRealm(100)
	rid := createDefaultRound(cur, 500_000_000, 15)
	testing.SetHeight(116)
	FinalizeRound(cross(cur), rid)

	uassert.AbortsWithMessage(t, cur, "round already finalized or cancelled", func() {
		FinalizeRound(cross(cur), rid)
	})
}

func TestRenderInvalidAndMissingRound(cur realm, t *testing.T) {
	setupFreshRealm(100)
	uassert.True(t, strings.Contains(Render("round/abc"), "Invalid round ID"))
	uassert.True(t, strings.Contains(Render("round/999"), "Round Not Found"))
}
