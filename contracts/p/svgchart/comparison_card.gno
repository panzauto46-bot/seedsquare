package svgchart

import "strings"

// ComparisonCard renders a two-column contrast card (e.g. Whale vs. Community Crowd).
func ComparisonCard(leftLabel, leftVal, rightLabel, rightVal, subtitle string) string {
	lLabel := EscapeXML(truncateText(leftLabel, 34))
	lVal := EscapeXML(truncateText(leftVal, 30))
	rLabel := EscapeXML(truncateText(rightLabel, 34))
	rVal := EscapeXML(truncateText(rightVal, 30))
	sub := EscapeXML(truncateText(subtitle, 72))

	var b strings.Builder
	b.WriteString(`<svg xmlns="http://www.w3.org/2000/svg" width="680" height="148" viewBox="0 0 680 148">`)
	b.WriteString(`<rect width="680" height="148" rx="12" fill="#FAF8F5" stroke="#E2DDD5"/>`)
	b.WriteString(`<text x="24" y="28" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="#52525B">` + sub + `</text>`)

	// Left comparison box (amber-tinted for whale/collusion warning)
	b.WriteString(`<rect x="24" y="42" width="306" height="84" rx="8" fill="#FFFBEB" stroke="#F59E0B"/>`)
	b.WriteString(`<text x="40" y="70" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" font-weight="600" fill="#92400E">` + lLabel + `</text>`)
	b.WriteString(`<text x="40" y="102" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="#B45309">` + lVal + `</text>`)

	// Right comparison box (emerald-tinted for community match)
	b.WriteString(`<rect x="350" y="42" width="306" height="84" rx="8" fill="#ECFDF5" stroke="#0E7C66"/>`)
	b.WriteString(`<text x="366" y="70" font-family="ui-sans-serif, system-ui, sans-serif" font-size="12" font-weight="600" fill="#065F46">` + rLabel + `</text>`)
	b.WriteString(`<text x="366" y="102" font-family="ui-monospace, monospace" font-size="18" font-weight="700" fill="#0E7C66">` + rVal + `</text>`)

	b.WriteString(`</svg>`)
	return b.String()
}
