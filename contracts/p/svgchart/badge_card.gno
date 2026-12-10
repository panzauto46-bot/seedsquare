package svgchart

import "strings"

// ContributorBadge renders an on-chain civic-fintech badge SVG card.
func ContributorBadge(roundTitle, badgeTier, contribDisplay, addressShort string) string {
	rTitle := EscapeXML(truncateText(roundTitle, 40))
	tier := EscapeXML(truncateText(badgeTier, 28))
	contrib := EscapeXML(truncateText(contribDisplay, 24))
	addr := EscapeXML(truncateText(addressShort, 30))

	accent := "#0E7C66"
	bg := "#ECFDF5"
	if badgeTier == "Tavern Patron" {
		accent = "#B45309"
		bg = "#FFFBEB"
	} else if badgeTier == "Funded Builder" {
		accent = "#1D4ED8"
		bg = "#EFF6FF"
	}

	var b strings.Builder
	b.WriteString(`<svg xmlns="http://www.w3.org/2000/svg" width="380" height="190" viewBox="0 0 380 190">`)
	b.WriteString(`<rect width="380" height="190" rx="14" fill="#18181B" stroke="` + accent + `" stroke-width="2"/>`)
	b.WriteString(`<rect x="20" y="20" width="144" height="26" rx="13" fill="` + bg + `"/>`)
	b.WriteString(`<text x="34" y="37" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" fill="` + accent + `">` + tier + `</text>`)
	b.WriteString(`<text x="20" y="76" font-family="ui-sans-serif, system-ui, sans-serif" font-size="17" font-weight="700" fill="#FAF8F5">SeedSquare Proof</text>`)
	b.WriteString(`<text x="20" y="100" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" fill="#A1A1AA">` + rTitle + `</text>`)
	b.WriteString(`<line x1="20" y1="120" x2="360" y2="120" stroke="#27272A" stroke-width="1"/>`)
	b.WriteString(`<text x="20" y="145" font-family="ui-monospace, monospace" font-size="15" font-weight="700" fill="#34D399">` + contrib + `</text>`)
	b.WriteString(`<text x="20" y="168" font-family="ui-monospace, monospace" font-size="11" fill="#A1A1AA">Holder: ` + addr + `</text>`)
	b.WriteString(`</svg>`)
	return b.String()
}
