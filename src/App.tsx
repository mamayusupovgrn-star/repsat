import { CheckCircle2 } from "lucide-react";
import katex from "katex";
import { fraction, add, format } from "mathjs";
import repsatMark from "./assets/repsat-mark.svg";
import {
  PRIMARY_SLOGAN,
  SECONDARY_PHRASE,
  TRADEMARK_DISCLAIMER,
  COMPLEMENT_STATEMENT,
} from "./config/site";

/* ---------- KaTeX rendered string ---------- */
const katexHtml = katex.renderToString(
  "\\frac{3}{4} + \\frac{1}{2} = \\frac{5}{4}",
  { throwOnError: false },
);

/* ---------- Math.js exact fraction check ---------- */
const result = add(fraction("3/4"), fraction("1/2"));
const mathjsResult = format(result, { fraction: "ratio" });

/* ---------- Color swatch data ---------- */
const COLOR_SWATCHES: { label: string; hex: string }[] = [
  { label: "Brand Primary", hex: "#324DC7" },
  { label: "Primary Hover", hex: "#273FA8" },
  { label: "Brand Navy", hex: "#1B2264" },
  { label: "Brand Soft", hex: "#E6EDF8" },
  { label: "Brand Accent", hex: "#FEDB00" },
  { label: "Page BG", hex: "#FAFAFA" },
  { label: "Surface", hex: "#FFFFFF" },
  { label: "Text Primary", hex: "#202124" },
  { label: "Text Secondary", hex: "#6F747C" },
  { label: "Border Subtle", hex: "#C8CCD2" },
  { label: "Border Control", hex: "#7C8794" },
  { label: "Success Text", hex: "#176B3A" },
  { label: "Success BG", hex: "#EAF5EE" },
  { label: "Error Text", hex: "#B42336" },
  { label: "Error BG", hex: "#FCECEE" },
  { label: "Warning Text", hex: "#8A5A00" },
];

function isDark(hex: string): boolean {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

export default function App() {
  return (
    <div
      style={{
        maxWidth: 1024,
        margin: "0 auto",
        padding: "0 24px",
        backgroundColor: "#FAFAFA",
        minHeight: "100vh",
      }}
    >
      {/* ───────── HEADER ───────── */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          backgroundColor: "#FFFFFF",
          borderBottom: "1px solid #C8CCD2",
          padding: "16px 24px",
          marginLeft: -24,
          marginRight: -24,
        }}
      >
        <img
          src={repsatMark}
          alt="RepSAT logo"
          width={36}
          height={36}
          style={{ display: "block" }}
        />
        <span
          style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 700,
            fontSize: 20,
            color: "#1B2264",
          }}
        >
          RepSAT
        </span>
        <CheckCircle2
          size={20}
          strokeWidth={2}
          color="#176B3A"
          aria-hidden="true"
        />
      </header>

      {/* ───────── MAIN ───────── */}
      <main style={{ padding: "24px 0", display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Section 1 — Brand & Typography Check */}
        <section
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #C8CCD2",
            borderRadius: 8,
            padding: 24,
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 700,
              fontSize: 28,
              color: "#1B2264",
              margin: "0 0 12px",
            }}
          >
            RepSAT V1 — Foundation Verification
          </h1>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 500,
              fontSize: 18,
              color: "#324DC7",
              margin: "0 0 4px",
            }}
          >
            {PRIMARY_SLOGAN}
          </p>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 500,
              fontSize: 14,
              color: "#6F747C",
              margin: "0 0 16px",
            }}
          >
            {SECONDARY_PHRASE}
          </p>
          <p
            style={{
              fontFamily: "var(--font-reading)",
              fontWeight: 400,
              fontSize: 16,
              color: "#202124",
              margin: "0 0 8px",
            }}
          >
            Noto Serif 400 — The passage text renders in a readable serif face
            designed for extended reading.
          </p>
          <p
            style={{
              fontFamily: "var(--font-math-support)",
              fontWeight: 400,
              fontSize: 16,
              color: "#202124",
              margin: "0 0 12px",
            }}
          >
            STIX Two Text 400 — Supporting math typography for formula labels
            and reference-sheet copy.
          </p>
          <p className="tabular-timer" style={{ fontSize: 20, color: "#1B2264", margin: 0 }}>
            32:00
          </p>
        </section>

        {/* Section 2 — Color Token Swatches */}
        <section
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #C8CCD2",
            borderRadius: 8,
            padding: 24,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 700,
              fontSize: 20,
              color: "#1B2264",
              margin: "0 0 16px",
            }}
          >
            Color Token Swatches
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
              gap: 12,
            }}
          >
            {COLOR_SWATCHES.map((s) => (
              <div
                key={s.hex + s.label}
                style={{
                  backgroundColor: s.hex,
                  border: "1px solid #C8CCD2",
                  borderRadius: 6,
                  padding: "20px 10px 10px",
                  textAlign: "center",
                  minHeight: 70,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 500,
                    fontSize: 11,
                    color: isDark(s.hex) ? "#FFFFFF" : "#202124",
                  }}
                >
                  {s.label}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontWeight: 700,
                    fontSize: 12,
                    color: isDark(s.hex) ? "#FFFFFF" : "#202124",
                  }}
                >
                  {s.hex}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3 — Bundled KaTeX & Math.js Check */}
        <section
          style={{
            backgroundColor: "#FFFFFF",
            border: "1px solid #C8CCD2",
            borderRadius: 8,
            padding: 24,
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 700,
              fontSize: 20,
              color: "#1B2264",
              margin: "0 0 16px",
            }}
          >
            Bundled KaTeX &amp; Math.js Check
          </h2>
          <div style={{ margin: "0 0 16px", overflowX: "auto" }}>
            <div dangerouslySetInnerHTML={{ __html: katexHtml }} />
          </div>
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontWeight: 500,
              fontSize: 16,
              color: "#202124",
              margin: 0,
            }}
          >
            Math.js exact fraction: 3/4 + 1/2 ={" "}
            <strong style={{ color: "#176B3A" }}>{mathjsResult}</strong>
          </p>
        </section>

        {/* Stage 1 Verification Subtext */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 400,
            fontSize: 14,
            color: "#6F747C",
            textAlign: "center",
            margin: 0,
          }}
        >
          Stage 1 scaffold active. Design tokens, bundled fonts, KaTeX, Lucide
          icons, and Math.js verified.
        </p>
      </main>

      {/* ───────── FOOTER ───────── */}
      <footer
        style={{
          backgroundColor: "#FFFFFF",
          borderTop: "1px solid #C8CCD2",
          padding: "20px 24px",
          marginLeft: -24,
          marginRight: -24,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 400,
            fontSize: 13,
            color: "#6F747C",
            margin: "0 0 8px",
            lineHeight: 1.5,
          }}
        >
          {TRADEMARK_DISCLAIMER}
        </p>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontWeight: 400,
            fontSize: 13,
            color: "#6F747C",
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          {COMPLEMENT_STATEMENT}
        </p>
      </footer>
    </div>
  );
}
