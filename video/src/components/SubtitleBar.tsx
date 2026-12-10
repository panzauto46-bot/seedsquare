import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface SubtitleCue {
  from: number;
  to: number;
  text: string;
}

const CUES: SubtitleCue[] = [
  // Scene 1: Intro (0 - 300)
  {
    from: 18,
    to: 160,
    text: "Meet SeedSquare — anti-collusion quadratic funding and on-chain analytics built on Gno.land.",
  },
  {
    from: 168,
    to: 292,
    text: "Designed so ten community backers with 10 GNOT beat a single whale donating 100 GNOT.",
  },
  // Scene 2: The Problem (300 - 780)
  {
    from: 312,
    to: 540,
    text: "Traditional grant matching pools fail in two ways: single-whale capture and coordinated wallet rings.",
  },
  {
    from: 548,
    to: 770,
    text: "Even standard Quadratic Funding still rewards pairs of wallets that co-fund mirror projects.",
  },
  // Scene 3: Math Proof (780 - 1440)
  {
    from: 792,
    to: 1005,
    text: "Here is a 1,000 GNOT benchmark pool under Standard QF — colluding rings still capture 181.8 GNOT.",
  },
  {
    from: 1012,
    to: 1235,
    text: "Now watch SeedSquare's Pairwise Anti-Collusion formula activate deterministically on-chain.",
  },
  {
    from: 1242,
    to: 1430,
    text: "Collusion share drops by 78%, the lone whale stays at 0.0 GNOT, and grassroots builders win 96%.",
  },
  // Scene 4: Live Product Showcase (1440 - 2040)
  {
    from: 1452,
    to: 1732,
    text: "Everything runs in a fast monochrome web app live on Onyx Testnet with one-click Copy for your agent.",
  },
  {
    from: 1742,
    to: 2030,
    text: "Judges and organizers can stress-test whales, collusion pairs, and early conviction in the Simulator.",
  },
  // Scene 5: Architecture & Verification (2040 - 2520)
  {
    from: 2052,
    to: 2295,
    text: "Under the hood, four composable Gno modules handle integer math, escaped SVG charts, escrow, and badges.",
  },
  {
    from: 2302,
    to: 2510,
    text: "Every contract passes 45 of 45 gno tests with exact 1 ugnot BigInt parity and native /llms.txt agent specs.",
  },
  // Scene 6: Closing CTA (2520 - 2850)
  {
    from: 2532,
    to: 2835,
    text: "Explore the live Onyx realms, simulator, and open-source code at seedsquare.vercel.app.",
  },
];

export const SubtitleBar: React.FC = () => {
  const frame = useCurrentFrame();
  const active = CUES.find((c) => frame >= c.from && frame <= c.to);
  if (!active) {
    return null;
  }

  const fadeIn = interpolate(frame, [active.from, active.from + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [active.to - 8, active.to], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 28,
        display: "flex",
        justifyContent: "center",
        padding: "0 80px",
        pointerEvents: "none",
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(9, 9, 11, 0.92)",
          color: "#FAFAFA",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          borderRadius: 16,
          padding: "14px 30px",
          fontFamily: '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, sans-serif',
          fontSize: 25,
          fontWeight: 600,
          lineHeight: 1.35,
          textAlign: "center",
          maxWidth: 1360,
          boxShadow: "0 14px 36px rgba(9, 9, 11, 0.24)",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
