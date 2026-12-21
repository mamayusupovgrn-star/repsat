import { useId, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import {
  buildTestCount,
  getQuestionBank,
  moduleRunUrl,
  TEST_SIZES,
  type TestLength,
} from "../../data/questions";
import { POOL_TOPICS } from "../../data/pool";
import type { DifficultyLevel, SectionType } from "../../data/schemas/question-schema";
import type { CompletedRunRecord, TimingMode } from "../../storage/storage-schema";
import { DifficultyBars } from "./DifficultyBars";

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  /** Read after the label, as the option's description */
  detail?: ReactNode;
  icon?: ReactNode;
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
        style={{ "--n": options.length } as React.CSSProperties}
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
            {option.icon}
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
      .filter((run) => run.runType === section && run.build?.startsWith(prefix))
      .map((run) => Number(run.build!.slice(prefix.length))),
  );
}

export interface TestBuilderProps {
  runs: CompletedRunRecord[];
  onStart: (targetUrl: string) => void;
}

export function TestBuilder({ runs, onStart }: TestBuilderProps) {
  const [section, setSection] = useState<SectionType>("rw");
  const [length, setLength] = useState<TestLength>("short");
  const [level, setLevel] = useState<DifficultyLevel>("medium");
  const [timing, setTiming] = useState<TimingMode>("timed");
  // A test picked from the numbered squares; cleared when the kind of test changes
  const [picked, setPicked] = useState<number | null>(null);

  const count = buildTestCount(section, length, level);
  const done = finishedTests(runs, section, level, length);
  const firstOpen = Array.from({ length: count }, (_, i) => i + 1).find((n) => !done.has(n)) ?? 1;
  const number = picked !== null && picked <= count ? picked : firstOpen;

  const build = `${level}-${length}-${number}`;
  const bank = getQuestionBank(section, 1, build);
  const href = moduleRunUrl(section, timing, 1, build);
  const domains = new Set(bank.questions.map((q) => q.domain)).size;

  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPicked(null);
    };

  const onLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onStart(href);
  };

  return (
    <section id="build" aria-labelledby="build-heading" className="pr-block">
      <div className="pr-block-head">
        <h2 id="build-heading" className="pr-h2">
          Build a test
        </h2>
        <p className="pr-note">One difficulty at a time, with the test-day timer and tools.</p>
      </div>

      <div className="pr-build">
        <div className="pr-picks">
          <Choice
            label="Section"
            value={section}
            onChange={change(setSection)}
            options={[
              {
                value: "rw",
                label: "Reading and Writing",
                icon: <span className="pr-glyph" data-subject="rw" aria-hidden="true">Aa</span>,
                detail: `${poolSize("rw")} questions`,
              },
              {
                value: "math",
                label: "Math",
                icon: <span className="pr-glyph" data-subject="math" aria-hidden="true">π</span>,
                detail: `${poolSize("math")} questions`,
              },
            ]}
          />
          <Choice
            label="Length"
            value={length}
            onChange={change(setLength)}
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
            onChange={change(setLevel)}
            options={(["easy", "medium", "hard"] as const).map((value) => ({
              value,
              label: LEVEL_NAMES[value],
              icon: <DifficultyBars level={value} />,
              detail: `${buildTestCount(section, length, value)} tests`,
            }))}
          />
        </div>

        <section aria-labelledby="ticket-heading" className="pr-ticket" data-subject={section}>
          <div className="pr-ticket-top">
            <h3 id="ticket-heading" className="pr-ticket-kicker">
              Your test
            </h3>
            <p key={build} className="pr-ticket-title pr-swap">
              {/* Keeps each "·" on the line before it, so no line starts with one */}
              {bank.title.replaceAll(" · ", "\u00a0· ")}
            </p>
          </div>

          <div className="pr-ticket-body">
            <dl key={`${build}-${timing}`} className="pr-ticket-stats pr-swap">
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

            <p className="pr-ticket-line">
              <DifficultyBars level={level} />
              All {level} questions
            </p>
            <p className="pr-ticket-line pr-ticket-soft">{TOOLS[section]}</p>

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
                onChange={setTiming}
                options={[
                  { value: "timed", label: "Timed" },
                  { value: "untimed", label: "Untimed" },
                ]}
              />
              <Link to={href} onClick={onLinkClick} className="pr-start">
                <span>Start test</span>
                <ArrowRight size={18} strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </div>
            <p className="pr-ticket-note">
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
