import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrandMark } from "./components/BrandMark";
import { SubtitleBar } from "./components/SubtitleBar";

const FONT_SANS = '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, sans-serif';
const FONT_DISPLAY = '"Bricolage Grotesque", "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Cascadia Mono", Consolas, monospace';

const SceneFrame: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [duration - 14, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAFAFA",
        color: "#09090B",
        fontFamily: FONT_SANS,
        opacity: Math.min(fadeIn, fadeOut),
        padding: "56px 104px 124px 104px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const SectionBadge: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      display: "inline-flex",
      alignSelf: "flex-start",
      padding: "8px 18px",
      borderRadius: 999,
      border: "1.5px solid #09090B",
      backgroundColor: "#FFFFFF",
      fontSize: 20,
      fontWeight: 700,
      letterSpacing: "0.02em",
      color: "#09090B",
      marginBottom: 24,
    }}
  >
    {text}
  </div>
);

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoSpring = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const titleOpacity = interpolate(frame, [18, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [18, 42], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOpacity = interpolate(frame, [45, 72], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneFrame duration={300}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${0.86 + logoSpring * 0.14})`,
            opacity: logoSpring,
            marginBottom: 34,
          }}
        >
          <BrandMark size={136} />
        </div>

        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.02,
              color: "#09090B",
            }}
          >
            SeedSquare
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 700,
              color: "#27272A",
              marginTop: 18,
              letterSpacing: "-0.02em",
            }}
          >
            Fairer Community Funding on Gno.land
          </div>
        </div>

        <div
          style={{
            opacity: subOpacity,
            marginTop: 42,
            padding: "16px 32px",
            borderRadius: 999,
            backgroundColor: "#09090B",
            color: "#FFFFFF",
            fontSize: 26,
            fontWeight: 600,
          }}
        >
          Ten people giving 10 GNOT beat one whale giving 100 GNOT — enforced on-chain.
        </div>
      </div>
    </SceneFrame>
  );
};

const ProblemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftSpring = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 18 } });
  const rightSpring = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 18 } });

  return (
    <SceneFrame duration={480}>
      <SectionBadge text="01 · The Problem With Public Goods Grants" />
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.08,
          marginBottom: 46,
          maxWidth: 1320,
        }}
      >
        Traditional matching pools break under whales and coordinated wallets.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36 }}>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #E4E4E7",
            borderRadius: 32,
            padding: 48,
            opacity: leftSpring,
            transform: `translateY(${(1 - leftSpring) * 28}px)`,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, color: "#71717A", marginBottom: 14 }}>
            FAILURE MODE A · WHALE MONOPOLY
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, marginBottom: 18 }}>
            1 Rich Donor = Outsized Control
          </div>
          <div style={{ fontSize: 26, lineHeight: 1.5, color: "#52525B" }}>
            In linear grants or poorly bounded pools, a single 100 GNOT backer hijacks matching
            rewards without proving broad community support.
          </div>
          <div
            style={{
              marginTop: 32,
              padding: "16px 22px",
              borderRadius: 18,
              backgroundColor: "#F4F4F5",
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            SeedSquare rule: 1 unique donor = 0.0 GNOT match
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#09090B",
            color: "#FFFFFF",
            borderRadius: 32,
            padding: 48,
            opacity: rightSpring,
            transform: `translateY(${(1 - rightSpring) * 28}px)`,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, color: "#A1A1AA", marginBottom: 14 }}>
            FAILURE MODE B · COLLUSION RINGS
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, marginBottom: 18 }}>
            Standard QF Still Pays Colluders
          </div>
          <div style={{ fontSize: 26, lineHeight: 1.5, color: "#D4D4D8" }}>
            When 2 coordinated accounts co-fund mirror projects across a round, standard Quadratic
            Funding rewards the overlap instead of penalizing it.
          </div>
          <div
            style={{
              marginTop: 32,
              padding: "16px 22px",
              borderRadius: 18,
              backgroundColor: "#27272A",
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              color: "#FFFFFF",
            }}
          >
            SeedSquare solution: Pairwise Penalty + Block Conviction
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};

const MathProofScene: React.FC = () => {
  const frame = useCurrentFrame();
  // Morph smoothly from Standard QF (t=0) to SeedSquare Pairwise QF (t=1)
  const t = interpolate(frame, [210, 390], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rows = [
    {
      name: "10 Crowd Supporters (10 GNOT each)",
      std: 818.2,
      pw: 961.2,
      tag: "Grassroots builders",
      highlight: true,
    },
    {
      name: "Collusion Ring A (2 coordinated wallets, 100 GNOT)",
      std: 90.9,
      pw: 19.4,
      tag: "Overlap penalized -78%",
      highlight: false,
    },
    {
      name: "Collusion Ring B (2 coordinated wallets, 100 GNOT)",
      std: 90.9,
      pw: 19.4,
      tag: "Overlap penalized -78%",
      highlight: false,
    },
    {
      name: "1 Whale Donor (100 GNOT solo donation)",
      std: 0.0,
      pw: 0.0,
      tag: "0 matching guaranteed",
      highlight: false,
    },
  ];

  const modeLabel =
    t < 0.5 ? "STANDARD QUADRATIC FUNDING" : "SEEDSQUARE PAIRWISE ANTI-COLLUSION QF";

  return (
    <SceneFrame duration={660}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SectionBadge text="02 · Live Deterministic Math Benchmark (1,000 GNOT Pool)" />
        <div
          style={{
            padding: "10px 22px",
            borderRadius: 999,
            backgroundColor: t < 0.5 ? "#E4E4E7" : "#09090B",
            color: t < 0.5 ? "#09090B" : "#FFFFFF",
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            marginBottom: 24,
          }}
        >
          {modeLabel}
        </div>
      </div>

      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 54,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          marginBottom: 34,
        }}
      >
        Watch Pairwise Anti-Collusion redirect 96% of the pool to the crowd.
      </div>

      <div
        style={{
          backgroundColor: "#FFFFFF",
          border: "1.5px solid #E4E4E7",
          borderRadius: 32,
          padding: "36px 44px",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {rows.map((r) => {
          const val = r.std + (r.pw - r.std) * t;
          const pct = Math.max(0, Math.min(100, (val / 1000) * 100));
          return (
            <div key={r.name}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: 26, fontWeight: 700 }}>
                  {r.name}{" "}
                  <span style={{ fontSize: 20, fontWeight: 500, color: "#71717A", marginLeft: 12 }}>
                    · {r.tag}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 32,
                    fontWeight: 700,
                    color: r.highlight ? "#09090B" : "#52525B",
                  }}
                >
                  {val.toFixed(1)} GNOT
                </div>
              </div>
              <div
                style={{
                  height: 22,
                  borderRadius: 999,
                  backgroundColor: "#F4F4F5",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${pct}%`,
                    borderRadius: 999,
                    backgroundColor: r.highlight ? "#09090B" : "#71717A",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 26,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: FONT_MONO,
          fontSize: 20,
          color: "#52525B",
        }}
      >
        <span>100% Integer Math (ISqrt + 128-bit MulDiv, zero float64)</span>
        <span>Exact 1 ugnot parity across Gno contracts &amp; Web BigInt engine</span>
      </div>
    </SceneFrame>
  );
};

const ShowcaseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const showSim = frame >= 300;
  const imgSrc = showSim ? staticFile("simulator-preview.png") : staticFile("footer-preview.png");
  const localFrame = showSim ? frame - 300 : frame;
  const zoom = interpolate(localFrame, [0, 300], [1, 1.035], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cardOpacity = interpolate(localFrame, [0, 16, 284, 300], [0.2, 1, 1, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneFrame duration={600}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <SectionBadge
          text={
            showSim
              ? "03 · Interactive Matching Simulator & Copy-for-Agent"
              : "03 · Live Zero-Scroll Monochrome Web App on Vercel"
          }
        />
        <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: "#52525B", marginBottom: 24 }}>
          https://seedsquare.vercel.app
        </div>
      </div>

      <div
        style={{
          flex: 1,
          borderRadius: 28,
          border: "1.5px solid #D4D4D8",
          backgroundColor: "#FFFFFF",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 24px 60px rgba(9,9,11,0.08)",
          opacity: cardOpacity,
        }}
      >
        <Img
          src={imgSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: `scale(${zoom})`,
          }}
        />
      </div>
    </SceneFrame>
  );
};

const ArchitectureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const modules = [
    {
      path: "p/qfmath",
      title: "Pure Integer Math",
      desc: "ISqrt, 128-bit MulDiv, Pairwise QF, Conviction Boost, Cap Redistribution.",
    },
    {
      path: "p/svgchart",
      title: "Pure-Gno SVG Engine",
      desc: "XML-escaped BarCharts, Comparison Cards & base64 embeds for gnoweb.",
    },
    {
      path: "r/seedsquare",
      title: "Escrow & Rounds",
      desc: "Multi-round funding, EOA checks, approval gates, CEI pull payouts.",
    },
    {
      path: "r/seedbadge",
      title: "Cross-Realm Badges",
      desc: "Imports seedsquare & svgchart to mint Early Seed & Builder proofs.",
    },
  ];

  const stats = [
    { k: "45 / 45", v: "gno test passing" },
    { k: "9 / 9", v: "Vitest BigInt parity tests" },
    { k: "Live on onyx-1", v: "All 4 modules deployed + /llms.txt" },
  ];

  return (
    <SceneFrame duration={480}>
      <SectionBadge text="04 · Composable 4-Module Architecture & Verification" />
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 58,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          marginBottom: 38,
        }}
      >
        Built as reusable Gno.land building blocks, verified end-to-end.
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 22 }}>
        {modules.map((m, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 14),
            fps,
            config: { damping: 18 },
          });
          return (
            <div
              key={m.path}
              style={{
                backgroundColor: "#FFFFFF",
                border: "1.5px solid #E4E4E7",
                borderRadius: 24,
                padding: 30,
                opacity: s,
                transform: `translateY(${(1 - s) * 24}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 20,
                  fontWeight: 700,
                  padding: "6px 12px",
                  borderRadius: 10,
                  backgroundColor: "#09090B",
                  color: "#FFFFFF",
                  display: "inline-block",
                  marginBottom: 18,
                }}
              >
                {m.path}
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 12 }}>{m.title}</div>
              <div style={{ fontSize: 20, lineHeight: 1.45, color: "#52525B" }}>{m.desc}</div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 22,
          marginTop: 30,
        }}
      >
        {stats.map((st) => (
          <div
            key={st.k}
            style={{
              backgroundColor: "#09090B",
              color: "#FFFFFF",
              borderRadius: 22,
              padding: "26px 32px",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 700 }}>{st.k}</div>
            <div style={{ fontSize: 21, color: "#D4D4D8", marginTop: 6 }}>{st.v}</div>
          </div>
        ))}
      </div>
    </SceneFrame>
  );
};

const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 18 } });

  return (
    <SceneFrame duration={330}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: s,
          transform: `scale(${0.94 + s * 0.06})`,
        }}
      >
        <BrandMark size={112} />
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 82,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            marginTop: 24,
          }}
        >
          SeedSquare
        </div>
        <div style={{ fontSize: 32, color: "#52525B", marginTop: 12, marginBottom: 38 }}>
          Anti-Collusion Quadratic Funding &amp; On-Chain Analytics for Gno.land
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            fontFamily: FONT_MONO,
            fontSize: 24,
            backgroundColor: "#FFFFFF",
            border: "1.5px solid #E4E4E7",
            borderRadius: 24,
            padding: "28px 44px",
          }}
        >
          <div>Live App: https://seedsquare.vercel.app</div>
          <div>Agent Spec: https://seedsquare.vercel.app/llms.txt</div>
          <div>GitHub: https://github.com/panzauto46-bot/seedsquare</div>
        </div>
      </div>
    </SceneFrame>
  );
};

export const SeedSquareDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#FAFAFA" }}>
      <Audio
        src={staticFile("bgm.wav")}
        volume={(f) =>
          interpolate(f, [0, 45, 2745, 2850], [0, 0.42, 0.42, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={0} durationInFrames={300}>
        <IntroScene />
      </Sequence>
      <Sequence from={300} durationInFrames={480}>
        <ProblemScene />
      </Sequence>
      <Sequence from={780} durationInFrames={660}>
        <MathProofScene />
      </Sequence>
      <Sequence from={1440} durationInFrames={600}>
        <ShowcaseScene />
      </Sequence>
      <Sequence from={2040} durationInFrames={480}>
        <ArchitectureScene />
      </Sequence>
      <Sequence from={2520} durationInFrames={330}>
        <ClosingScene />
      </Sequence>
      <SubtitleBar />
    </AbsoluteFill>
  );
};
