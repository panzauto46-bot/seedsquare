package svgchart

import (
	"strings"
	"testing"

	"gno.land/p/nt/uassert/v0"
)

func TestEscapeXMLHostileInputs(t *testing.T) {
	hostile := `<script>alert('xss')</script> & "><svg onload="hack">`
	escaped := EscapeXML(hostile)

	uassert.False(t, strings.Contains(escaped, "<script>"))
	uassert.False(t, strings.Contains(escaped, "<svg"))
	uassert.True(t, strings.Contains(escaped, "&lt;script&gt;"))
	uassert.True(t, strings.Contains(escaped, "&amp;"))
	uassert.True(t, strings.Contains(escaped, "&quot;"))
	uassert.True(t, strings.Contains(escaped, "&#39;"))
}

func TestBarChartEmptyAndZeroValues(t *testing.T) {
	emptySVG := BarChart("Empty Round", nil, 640, "#0E7C66")
	uassert.True(t, strings.HasPrefix(emptySVG, "<svg "))
	uassert.True(t, strings.HasSuffix(emptySVG, "</svg>"))
	uassert.True(t, strings.Contains(emptySVG, "No projects"))

	zeroItems := []BarItem{
		{Label: "Alpha", DirectVal: 0, MatchedVal: 0},
		{Label: "Beta", DirectVal: 0, MatchedVal: 0},
	}
	zeroSVG := BarChart("Zero Pool", zeroItems, 640, "#0E7C66")
	uassert.True(t, strings.HasPrefix(zeroSVG, "<svg "))
	uassert.True(t, strings.HasSuffix(zeroSVG, "</svg>"))
	uassert.True(t, strings.Contains(zeroSVG, "Alpha"))
}

func TestBarChartProportionalAndEscaped(t *testing.T) {
	items := []BarItem{
		{Label: "Crowd <Hero>", DirectVal: 100_000_000, MatchedVal: 961_000_000},
		{Label: "Whale & Co", DirectVal: 100_000_000, MatchedVal: 0},
	}
	svg := BarChart("Round #1 Allocation", items, 720, "#0E7C66")

	uassert.True(t, strings.Contains(svg, "Crowd &lt;Hero&gt;"))
	uassert.True(t, strings.Contains(svg, "Whale &amp; Co"))
	uassert.False(t, strings.Contains(svg, "<Hero>"))
	uassert.True(t, strings.Contains(svg, "100.0 GNOT"))
	uassert.True(t, strings.Contains(svg, "961.0 GNOT"))
}

func TestBarChartNegativeClampedToZero(t *testing.T) {
	items := []BarItem{
		{Label: "Neg", DirectVal: -50, MatchedVal: -10},
	}
	svg := BarChart("Sanity", items, 0, "")
	uassert.True(t, strings.HasPrefix(svg, "<svg "))
	uassert.True(t, strings.Contains(svg, "0.0 GNOT"))
}

func TestComparisonCardRendering(t *testing.T) {
	svg := ComparisonCard(
		"1 Whale (100 GNOT)", "0.0 GNOT match",
		"10 Crowd (10x10 GNOT)", "961.2 GNOT match",
		"Pairwise Anti-Collusion Advantage",
	)
	uassert.True(t, strings.HasPrefix(svg, "<svg "))
	uassert.True(t, strings.HasSuffix(svg, "</svg>"))
	uassert.True(t, strings.Contains(svg, "961.2 GNOT match"))
	uassert.True(t, strings.Contains(svg, "Pairwise Anti-Collusion Advantage"))
}

func TestComparisonCardEscapesHostileText(t *testing.T) {
	svg := ComparisonCard("<img src=x>", "0", "Crowd", "100", `A & "B"`)
	uassert.False(t, strings.Contains(svg, "<img"))
	uassert.True(t, strings.Contains(svg, "&lt;img src=x&gt;"))
	uassert.True(t, strings.Contains(svg, "A &amp; &quot;B&quot;"))
}

func TestContributorBadgeRendering(t *testing.T) {
	svg := ContributorBadge("Round #1 <Onyx>", "Tavern Patron", "25.0 GNOT", "g1abc...xyz")
	uassert.True(t, strings.HasPrefix(svg, "<svg "))
	uassert.True(t, strings.HasSuffix(svg, "</svg>"))
	uassert.True(t, strings.Contains(svg, "Round #1 &lt;Onyx&gt;"))
	uassert.True(t, strings.Contains(svg, "Tavern Patron"))
	uassert.True(t, strings.Contains(svg, "25.0 GNOT"))
	uassert.True(t, strings.Contains(svg, "g1abc...xyz"))
}

func TestFormatMarkdownEmbedBase64(t *testing.T) {
	svg := `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>`
	md := FormatMarkdownEmbed("Chart <1>", svg)
	uassert.True(t, strings.HasPrefix(md, "![Chart &lt;1&gt;](data:image/svg+xml;base64,"))
	uassert.True(t, strings.HasSuffix(md, ")"))
}

func TestFormatUgnotDisplay(t *testing.T) {
	uassert.Equal(t, "0.0 GNOT", formatUgnot(0))
	uassert.Equal(t, "1.5 GNOT", formatUgnot(1_500_000))
	uassert.Equal(t, "961.1 GNOT", formatUgnot(961_162_045))
}

func TestTruncateLabel(t *testing.T) {
	uassert.Equal(t, "Short", truncateText("Short", 18))
	uassert.Equal(t, "Very Long Proje...", truncateText("Very Long Project Name", 18))
}
