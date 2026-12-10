package seedbadge

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/p/seedsquare/qfmath"
	"gno.land/r/seedsquare/seedsquare"
)

var (
	orgAddr   = testutils.TestAddress("badge_org")
	donorLow  = testutils.TestAddress("badge_donor_low")
	donorMid  = testutils.TestAddress("badge_donor_mid")
	donorHigh = testutils.TestAddress("badge_donor_high")
	builder1  = testutils.TestAddress("badge_builder1")
	builder2  = testutils.TestAddress("badge_builder2")
)

func setupSeededRound(cur realm) (rid, pFunded, pUnfunded uint64) {
	resetBadgeStorage()
	testing.SetHeight(200)
	pkgAddr := chain.PackageAddress("gno.land/r/seedsquare/seedsquare")
	testing.IssueCoins(pkgAddr, chain.Coins{{"ugnot", 5_000_000_000}})

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	testing.SetOriginSend(chain.Coins{{"ugnot", 500_000_000}})
	rid = seedsquare.CreateRound(
		cross(cur),
		"Badge Demo Round",
		"Cross-realm verification round",
		qfmath.ModePairwiseQF,
		20,
		0,
		10_000_000,
		0,
	)

	testing.SetRealm(testing.NewUserRealm(builder1))
	pFunded = seedsquare.RegisterProject(cross(cur), rid, builder1, "Funded Tool", "Open infra", "")
	testing.SetRealm(testing.NewUserRealm(builder2))
	pUnfunded = seedsquare.RegisterProject(cross(cur), rid, builder2, "Solo Tool", "Single donor", "")

	testing.SetRealm(testing.NewUserRealm(orgAddr))
	seedsquare.ApproveProject(cross(cur), rid, pFunded, true)
	seedsquare.ApproveProject(cross(cur), rid, pUnfunded, true)

	// donorLow sends 0.5 GNOT (< 1 GNOT threshold)
	testing.SetRealm(testing.NewUserRealm(donorLow))
	testing.SetOriginSend(chain.Coins{{"ugnot", 500_000}})
	seedsquare.Contribute(cross(cur), rid, pFunded)

	// donorMid sends 2 GNOT (Early Seed)
	testing.SetRealm(testing.NewUserRealm(donorMid))
	testing.SetOriginSend(chain.Coins{{"ugnot", 2_000_000}})
	seedsquare.Contribute(cross(cur), rid, pFunded)

	// donorHigh sends 12 GNOT (Tavern Patron)
	testing.SetRealm(testing.NewUserRealm(donorHigh))
	testing.SetOriginSend(chain.Coins{{"ugnot", 12_000_000}})
	seedsquare.Contribute(cross(cur), rid, pFunded)

	// pUnfunded only has 1 donor -> 0 matching
	testing.SetRealm(testing.NewUserRealm(donorLow))
	testing.SetOriginSend(chain.Coins{{"ugnot", 1_000_000}})
	seedsquare.Contribute(cross(cur), rid, pUnfunded)

	testing.SetHeight(225)
	seedsquare.FinalizeRound(cross(cur), rid)
	return rid, pFunded, pUnfunded
}

func TestClaimContributorBadgeRequiresOneGnot(cur realm, t *testing.T) {
	rid, _, _ := setupSeededRound(cur)

	testing.SetRealm(testing.NewUserRealm(builder1))
	uassert.AbortsWithMessage(t, cur, "minimum 1 GNOT contribution required for badge", func() {
		ClaimContributorBadge(cross(cur), rid)
	})
}

func TestClaimContributorBadgeEarlySeedTier(cur realm, t *testing.T) {
	rid, _, _ := setupSeededRound(cur)

	testing.SetRealm(testing.NewUserRealm(donorMid))
	bid := ClaimContributorBadge(cross(cur), rid)
	uassert.Equal(t, uint64(1), bid)

	jsonOut := GetBadgesByOwnerJSON(donorMid)
	uassert.True(t, strings.Contains(jsonOut, TierEarlySeed))
}

func TestClaimContributorBadgeTavernPatronTier(cur realm, t *testing.T) {
	rid, _, _ := setupSeededRound(cur)

	testing.SetRealm(testing.NewUserRealm(donorHigh))
	bid := ClaimContributorBadge(cross(cur), rid)
	uassert.Equal(t, uint64(1), bid)

	jsonOut := GetBadgesByOwnerJSON(donorHigh)
	uassert.True(t, strings.Contains(jsonOut, TierTavernPatron))
}

func TestDoubleClaimContributorBadgePanics(cur realm, t *testing.T) {
	rid, _, _ := setupSeededRound(cur)

	testing.SetRealm(testing.NewUserRealm(donorMid))
	ClaimContributorBadge(cross(cur), rid)
	uassert.AbortsWithMessage(t, cur, "contributor badge already claimed for round", func() {
		ClaimContributorBadge(cross(cur), rid)
	})
}

func TestClaimBuilderBadgeVerification(cur realm, t *testing.T) {
	rid, pFunded, pUnfunded := setupSeededRound(cur)

	// Unfunded project cannot claim builder badge
	testing.SetRealm(testing.NewUserRealm(builder2))
	uassert.AbortsWithMessage(t, cur, "project did not receive matching funds", func() {
		ClaimBuilderBadge(cross(cur), rid, pUnfunded)
	})

	// Outsider cannot claim builder1's badge
	testing.SetRealm(testing.NewUserRealm(donorMid))
	uassert.AbortsWithMessage(t, cur, "caller is not project owner or payout address", func() {
		ClaimBuilderBadge(cross(cur), rid, pFunded)
	})

	// Funded builder claims once, double-mint aborts
	testing.SetRealm(testing.NewUserRealm(builder1))
	bid := ClaimBuilderBadge(cross(cur), rid, pFunded)
	uassert.Equal(t, uint64(1), bid)
	uassert.AbortsWithMessage(t, cur, "builder badge already claimed for project", func() {
		ClaimBuilderBadge(cross(cur), rid, pFunded)
	})
}

func TestGetBadgesByOwnerJSONAndRenderSVG(cur realm, t *testing.T) {
	rid, pFunded, _ := setupSeededRound(cur)

	testing.SetRealm(testing.NewUserRealm(donorHigh))
	ClaimContributorBadge(cross(cur), rid)
	testing.SetRealm(testing.NewUserRealm(builder1))
	ClaimBuilderBadge(cross(cur), rid, pFunded)

	page := Render("")
	uassert.True(t, strings.Contains(page, "SeedBadge"))
	uassert.True(t, strings.Contains(page, "data:image/svg+xml;base64,"))
	uassert.True(t, strings.Contains(page, "Total Badges Minted: **2**"))
	uassert.True(t, strings.Contains(GetBadgesByOwnerJSON(donorHigh), TierTavernPatron))
	uassert.True(t, strings.Contains(GetBadgesByOwnerJSON(builder1), TierFundedBuilder))
	uassert.True(t, strings.Contains(Render("owner/"+donorHigh.String()), "data:image/svg+xml;base64,"))
}
