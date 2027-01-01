import { useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  buildTestCount,
  getBankInfo,
  moduleRunUrl,
  TEST_SIZES,
  type TestLength,
} from "../../data/questions";
import { POOL_TOPICS } from "../../data/pool";
import type { DifficultyLevel, SectionType } from "../../data/schemas/question-schema";
import { nextBuilt } from "../../progress/next-test";
import { type CompletedRunRecord, isFinished, type TimingMode } from "../../storage/storage-schema";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Read after the label, as the option's description */
  detail?: ReactNode;
  /** Accessible name when the visible label is too short, e.g. "Test 3, finished" */
  name?: string;
  done?: boolean;
}

/** A radio group drawn as tiles, chips or a segmented switch; arrow keys move the choice */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = "tiles",
  hideLabel = false,
}: {
  label: string;
  options: ChoiceOption<T>[];
  value: T;
  onChange: (next: T) => void;
  variant?: "tiles" | "seg" | "squares";
  hideLabel?: boolean;
}) {
  const id = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = options.findIndex((o) => o.value === value);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div className="pr-choice">
      <span id={`${id}-label`} className={hideLabel ? "sr-only" : "pr-choice-label"}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className={`pr-${variant}`}
        style={{ "--n": options.length, "--s": current } as React.CSSProperties}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            aria-label={option.name ?? (option.detail ? option.label : undefined)}
            aria-describedby={option.detail ? `${id}-${option.value}` : undefined}
            tabIndex={option.value === value ? 0 : -1}
            data-done={option.done || undefined}
            onClick={() => onChange(option.value)}
            onKeyDown={onKeyDown}
            className="pr-option"
          >
            <span className="pr-option-label">{option.label}</span>
            {option.detail && (
              <span id={`${id}-${option.value}`} className="pr-option-detail">
                {option.detail}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

const TOOLS: Record<SectionType, string> = {
  rw: "Timer, highlighter, cross-out, flag for review",
  math: "Timer, calculator, reference sheet, cross-out, flag for review",
};

const BEST_FOR: Record<TestLength, string> = {
  short: "A quick check",
  module: "Full module pacing",
};

const LEVEL_NAMES: Record<DifficultyLevel, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

const poolSize = (section: SectionType) =>
  POOL_TOPICS.filter((t) => t.section === section).reduce((sum, t) => sum + t.questions.length, 0);

const minutesOf = (section: SectionType, length: TestLength) => Math.round(TEST_SIZES[section][length].seconds / 60);

/** Numbers of the tests of this kind already finished */
function finishedTests(runs: CompletedRunRecord[], section: SectionType, level: DifficultyLevel, length: TestLength) {
  const prefix = `${level}-${length}-`;
  return new Set(
    runs
      .filter((run) => isFinished(run) && run.runType === section && run.build?.startsWith(prefix))
      .map((run) => Number(run.build!.slice(prefix.length))),
  );
}

interface Picks {
  section: SectionType;
  length: TestLength;
  level: DifficultyLevel;
  timing: TimingMode;
}

const PICKS_KEY = "repsat:v1:builder";
const FIRST_PICKS: Picks = { section: "rw", length: "short", level: "medium", timing: "timed" };

/** The last choices made in this browser. Anything that isn't a full set of real ones is left out. */
function loadPicks(): Picks {
  try {
    const kept: Picks = JSON.parse(localStorage.getItem(PICKS_KEY) ?? "null");
    const real =
      Object.hasOwn(TOOLS, kept.section) &&
      Object.hasOwn(BEST_FOR, kept.length) &&
      Object.hasOwn(LEVEL_NAMES, kept.level) &&
      (kept.timing === "timed" || kept.timing === "untimed");
    return real ? kept : FIRST_PICKS;
  } catch {
    return FIRST_PICKS;
  }
}

function savePicks(picks: Picks) {
  try {
    localStorage.setItem(PICKS_KEY, JSON.stringify(picks));
  } catch {
    // Storage is full or off: the choices last until the page is left
  }
}

export interface TestBuilderProps {
  runs: CompletedRunRecord[];
  onStart: (targetUrl: string) => void;
}

export function TestBuilder({ runs, onStart }: TestBuilderProps) {
  const [picks, setPicks] = useState(loadPicks);
  const { section, length, level, timing } = picks;
  // A test picked from the numbered squares; cleared when the kind of test changes
  const [picked, setPicked] = useState<number | null>(null);

  const count = buildTestCount(section, length, level);
  const done = finishedTests(runs, section, level, length);
  const number = picked !== null && picked <= count ? picked : (nextBuilt(runs, section, level, length) ?? 1);

  const build = `${level}-${length}-${number}`;
  const bank = getBankInfo(section, 1, build);
  const href = moduleRunUrl(section, timing, 1, build);
  const domains = new Set(bank.questions.map((q) => q.domain)).size;

  const change = (next: Partial<Picks>) => {
    setPicks({ ...picks, ...next });
    savePicks({ ...picks, ...next });
    if (!next.timing) setPicked(null);
  };

  const onLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onStart(href);
  };

  return (
    <section aria-labelledby="build-heading">
      <div className="pr-head">
        <div>
        <h2 id="build-heading" className="a-section-title">
          Build a test
        </h2>
        <p className="a-sub">One difficulty at a time, with the test-day timer and tools.</p>
        </div>
      </div>

      <div className="pr-build">
        <div className="pr-picks">
          <Choice
            label="Section"
            value={section}
            onChange={(section) => change({ section })}
            options={[
              {
                value: "rw",
                label: "Reading and Writing",
                detail: `${poolSize("rw")} questions`,
              },
              {
                value: "math",
                label: "Math",
                detail: `${poolSize("math")} questions`,
              },
            ]}
          />
          <Choice
            label="Length"
            value={length}
            onChange={(length) => change({ length })}
            options={(["short", "module"] as const).map((value) => ({
              value,
              label: value === "short" ? "Short" : "Module",
              detail: (
                <>
                  <span className="pr-num">
                    {TEST_SIZES[section][value].questions} questions · {minutesOf(section, value)} min
                  </span>
                  <span>{BEST_FOR[value]}</span>
                </>
              ),
            }))}
          />
          <Choice
            label="Difficulty"
            value={level}
            onChange={(level) => change({ level })}
            options={(["easy", "medium", "hard"] as const).map((value) => ({
              value,
              label: LEVEL_NAMES[value],
              detail: `${buildTestCount(section, length, value)} tests`,
            }))}
          />
        </div>

        <section aria-labelledby="ticket-heading" className="a-panel a-deep pr-ticket">
          <div>
            <h3 id="ticket-heading" className="a-sub">
              Your test
            </h3>
            <p className="a-panel-title">
              {/* Keeps each "·" on the line before it, so no line starts with one */}
              {bank.title.replaceAll(" · ", "\u00a0· ")}
            </p>
          </div>

          <div className="pr-ticket-body">
            <dl className="a-facts">
              <div>
                <dt>Questions</dt>
                <dd>{bank.questions.length}</dd>
              </div>
              <div>
                <dt>{timing === "timed" ? "Minutes" : "Timer"}</dt>
                <dd>{timing === "timed" ? minutesOf(section, length) : "Off"}</dd>
              </div>
              <div>
                <dt>Domains</dt>
                <dd>{domains}</dd>
              </div>
            </dl>

            <p>
              All {level} questions
            </p>
            <p className="a-sub">{TOOLS[section]}</p>

            <Choice
              label={`${LEVEL_NAMES[level]} tests: ${done.size} of ${count} finished`}
              variant="squares"
              value={String(number)}
              onChange={(value) => setPicked(Number(value))}
              options={Array.from({ length: count }, (_, i) => {
                const n = i + 1;
                return {
                  value: String(n),
                  label: String(n),
                  name: done.has(n) ? `Test ${n}, finished` : `Test ${n}`,
                  done: done.has(n),
                };
              })}
            />

            <div className="pr-ticket-foot">
              <Choice
                label="Timing"
                hideLabel
                variant="seg"
                value={timing}
                onChange={(timing) => change({ timing })}
                options={[
                  { value: "timed", label: "Timed" },
                  { value: "untimed", label: "Untimed" },
                ]}
              />
              <Link to={href} onClick={onLinkClick} className="a-btn a-btn-primary">
                Start test
              </Link>
            </div>
            <p className="a-sub">
              {timing === "timed"
                ? "The clock starts on the first question. You get a warning with 5 minutes left."
                : "No clock. Take the time you need."}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
