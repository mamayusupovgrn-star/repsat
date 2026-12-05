import { useState, type ReactNode } from "react";
import { Clock, Flag, RotateCcw, Strikethrough } from "lucide-react";

type BandTone = "yellow" | "blue" | "pink" | "green" | "indigo";

interface ToolBand {
  id: string;
  sentence: string;
  consequence: string;
  tone: BandTone;
  figure: ReactNode;
}

/* ---------- Interface fragments (real exam UI, rendered static) ---------- */

export function TimerFragment() {
  return (
    <div className="h-ui" data-ui aria-hidden="true">
      <div className="h-ui-bar">
        <span>Reading &amp; Writing Module</span>
        <span className="text-[22px] font-bold [font-variant-numeric:tabular-nums]">
          04:59
        </span>
        <span className="bg-white/10 px-2.5 py-1 text-[13px] text-white/50">
          Hide
        </span>
      </div>
      <div className="h-ui-alert">
        <Clock size={16} strokeWidth={2.5} />
        5 minutes remaining.
      </div>
      <div className="h-ui-pad">
        <p className="h-ui-reading m-0">
          Which choice completes the text with the most logical and precise
          word or phrase?
        </p>
        <div className="mt-3 h-ui-choice">
          <span className="h-ui-letter">A</span> substantiate
        </div>
      </div>
    </div>
  );
}

export function HighlightFragment() {
  return (
    <div className="h-ui" data-ui aria-hidden="true">
      <div className="h-ui-pad">
        <p className="h-ui-reading m-0">
          Marine biologists noticed that underwater microphones captured{" "}
          <span className="bg-[var(--color-hl-yellow)]">
            steady crackling sounds
          </span>{" "}
          after sunset. Researcher David Morales suspected it came from{" "}
          <span className="bg-[var(--color-hl-pink)]">snapping shrimp</span>{" "}
          sheltering among the{" "}
          <span className="bg-[var(--color-hl-blue)]">grass blades</span>.
        </p>
      </div>
      <div className="mx-4 mb-4 bg-[var(--ground)] p-3">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-full bg-[var(--color-hl-yellow)] ring-2 ring-[var(--ink)]" />
          <span className="h-7 w-7 rounded-full bg-[var(--color-hl-blue)]" />
          <span className="h-7 w-7 rounded-full bg-[var(--color-hl-pink)]" />
          <span className="ml-1 text-[13px] font-semibold underline underline-offset-4">
            Underline
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="flex-1 border-2 border-[var(--line-strong)] bg-white px-2.5 py-1.5 text-[13px]">
            Source of the sound?
          </span>
          <span className="bg-[var(--ink)] px-3 py-1.5 text-[13px] font-semibold text-white">
            Save
          </span>
        </div>
      </div>
    </div>
  );
}

export function CrossOutFragment() {
  return (
    <div className="h-ui" data-ui aria-hidden="true">
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <span className="inline-flex items-center gap-1.5 bg-[var(--accent-soft)] px-2.5 py-1.5 text-[13px] font-semibold text-[var(--accent-strong)] outline-2 outline-[var(--accent)] -outline-offset-2">
          <Strikethrough size={14} strokeWidth={2.5} />
          Cross-Out Mode
        </span>
        <span className="inline-flex items-center gap-1.5 bg-[var(--surface-2)] px-2.5 py-1.5 text-[13px] font-semibold">
          <RotateCcw size={14} strokeWidth={2.5} />
          Undo
        </span>
      </div>
      <div className="h-ui-pad">
        <div className="h-ui-choice">
          <span className="h-ui-letter">A</span> Officially declared
        </div>
        <div className="h-ui-choice border-[var(--accent)] bg-[var(--accent-soft)]">
          <span className="h-ui-letter border-[var(--accent)] bg-[var(--accent)] text-white">
            B
          </span>{" "}
          Noticeably stronger
        </div>
        <div className="h-ui-choice bg-[var(--ground)] text-[var(--ink-soft)] line-through decoration-2">
          <span className="h-ui-letter">C</span> Spoken aloud
        </div>
      </div>
    </div>
  );
}

export function FlagFragment() {
  const tiles = [
    { n: 1, answered: true },
    { n: 2, answered: true },
    { n: 3, answered: true },
    { n: 4, answered: true, flagged: true },
    { n: 5, answered: false },
    { n: 6, answered: true },
    { n: 7, answered: true },
    { n: 8, answered: false, flagged: true },
    { n: 9, answered: true },
    { n: 10, answered: true },
    { n: 11, answered: false },
    { n: 12, answered: true },
  ];
  return (
    <div className="h-ui" data-ui aria-hidden="true">
      <div className="h-ui-pad">
        <p className="m-0 text-[15px] font-bold">Check Your Work</p>
        <p className="m-0 mt-0.5 text-[13px] text-[var(--ink-soft)]">
          3 unanswered · 2 marked for review
        </p>
        <div className="mt-4 h-ui-tiles">
          {tiles.map((tile) => (
            <span
              key={tile.n}
              className="h-ui-tile"
              data-answered={tile.answered ? "true" : "false"}
            >
              {tile.n}
              {tile.flagged && (
                <span className="h-ui-flag">
                  <Flag size={12} strokeWidth={2.5} />
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CalculatorFragment() {
  const keys = ["sin", "cos", "tan", "(", ")", "7", "8", "9", "÷", "√", "4", "5", "6", "×", "^"];
  return (
    <div className="h-ui" data-ui aria-hidden="true">
      <div className="h-ui-bar">
        <span>Scientific Calculator</span>
        <span className="bg-white px-2 py-0.5 text-[12px] font-bold text-[var(--ink)]">
          DEG
        </span>
      </div>
      <div className="h-ui-pad">
        <div className="bg-[var(--ground)] px-3 py-2.5 text-right">
          <p className="m-0 text-[13px] text-[var(--ink-soft)]">sin(30) + 1/4</p>
          <p className="m-0 text-[28px] font-bold [font-variant-numeric:tabular-nums]">
            0.75
          </p>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {keys.map((key) => (
            <span key={key} className="h-ui-key">
              {key}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const TOOL_BANDS: ToolBand[] = [
  {
    id: "timer",
    sentence: "Hide the timer until it matters.",
    consequence:
      "It comes back by itself at 05:00 with a heads-up, and stays visible to the end.",
    tone: "yellow",
    figure: <TimerFragment />,
  },
  {
    id: "highlight",
    sentence: "Highlight passages in three colors.",
    consequence:
      "Yellow, blue or pink, plus a note of up to 240 characters on any highlight.",
    tone: "blue",
    figure: <HighlightFragment />,
  },
  {
    id: "crossout",
    sentence: "Cross out answers you've ruled out.",
    consequence:
      "Undo brings the last one back, and a crossed-out answer can't stay selected.",
    tone: "pink",
    figure: <CrossOutFragment />,
  },
  {
    id: "flag",
    sentence: "Flag questions to revisit later.",
    consequence:
      "Flags show in the question menu and on the Check Your Work grid before you submit.",
    tone: "green",
    figure: <FlagFragment />,
  },
  {
    id: "calculator",
    sentence: "Keep a calculator one click away.",
    consequence:
      "Scientific, in degrees or radians, and it remembers your last 5 results.",
    tone: "indigo",
    figure: <CalculatorFragment />,
  },
];

export function RehearseStrip() {
  const [onBands, setOnBands] = useState<Record<string, boolean>>({
    timer: true,
    highlight: true,
    crossout: true,
  });

  const toggle = (id: string) =>
    setOnBands((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section aria-labelledby="rehearse-heading" className="h-tools">
      <div className="h-grid h-wrap h-tools-intro">
        <h2 id="rehearse-heading" className="h-head" data-reveal>
          What You'll Rehearse
        </h2>
        <p
          className="h-lead"
          data-reveal
          style={{ "--i": 1 } as React.CSSProperties}
        >
          The tools you&rsquo;ll use on test day, where you&rsquo;d expect
          them. Switch one on to see it.
        </p>
      </div>

      {TOOL_BANDS.map((band, index) => {
        const isOn = Boolean(onBands[band.id]);
        const headingId = `band-${band.id}`;
        return (
          <div
            key={band.id}
            className="h-band"
            data-tone={band.tone}
            data-on={isOn ? "true" : "false"}
          >
            <div className="h-wrap">
              <div
                className="h-band-row"
                data-reveal
                style={{ "--i": index % 2 } as React.CSSProperties}
              >
                <h3 id={headingId} className="h-head">
                  {band.sentence}
                </h3>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-labelledby={headingId}
                  onClick={() => toggle(band.id)}
                  className="h-switch"
                  data-ui
                />
              </div>

              {isOn && (
                <div className="h-band-detail">
                  <p>{band.consequence}</p>
                  <div className="h-band-figure">{band.figure}</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
