import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import { CalendarDays, ChartColumn, ChevronDown, ListChecks, SunMoon, Target, UserRound } from "lucide-react";
import { COUNT_URL } from "../../config/counts";
import { SAT_TEST_DATES } from "../../config/sat-dates";
import { loadPracticeTests } from "../../practice-test/store";
import { toIsoDay } from "../../progress/dates";
import { type Goal, loadGoal, saveGoal, splitGoal } from "../../progress/goal";
import { loadName, MAX_NAME, saveName } from "../../progress/name";
import { loadWelcome, saveWelcome, WANT_NAMES, WANTS } from "../../progress/welcome";
import { countsAnswers, setCountsAnswers } from "../../progress/question-counts";
import { buildScoreHistory } from "../../progress/score-history";
import { daysUntilTestDate, loadRunHistory, loadTestDate, saveTestDate } from "../../storage/storage-service";
import { loadThemePreference, saveThemePreference, type ThemePreference } from "../../theme";
import { formatDate } from "../home/TestDateCard";

const THEMES: Array<[ThemePreference, string]> = [
  ["auto", "Auto"],
  ["light", "Light"],
  ["dark", "Dark"],
];

/** A row that opens its own editor under it */
function OpenRow({
  icon,
  title,
  value,
  open,
  onToggle,
  rowRef,
  clip = false,
  children,
}: {
  icon: ReactNode;
  title: string;
  value: string;
  open: boolean;
  onToggle: () => void;
  rowRef: RefObject<HTMLButtonElement | null>;
  /** The value stays on one line, cut short if it must be */
  clip?: boolean;
  children: ReactNode;
}) {
  const editId = useId();
  return (
    <li>
      <button ref={rowRef} type="button" className="a-set-row" aria-expanded={open} aria-controls={editId} onClick={onToggle}>
        <span className="a-set-ic" aria-hidden="true">
          {icon}
        </span>
        <span className="a-set-name">{title}</span>
        <span className={clip ? "a-set-val a-set-clip" : "a-set-val a-num"}>{value}</span>
        <ChevronDown size={18} strokeWidth={1.8} aria-hidden="true" className="a-set-chev" />
      </button>
      <div id={editId} className="a-set-edit" hidden={!open}>
        {open && children}
      </div>
    </li>
  );
}

function DatePick({ testDate, onChoose }: { testDate: string | null; onChoose: (iso: string) => void }) {
  const otherId = useId();
  const now = new Date();
  return (
    <>
      <ul className="a-set-dates" aria-label="Official SAT dates">
        {SAT_TEST_DATES.filter((entry) => daysUntilTestDate(entry.date, now) >= 0)
          .slice(0, 6)
          .map((entry) => (
            <li key={entry.date}>
              <button type="button" className="a-set-date" aria-pressed={testDate === entry.date} onClick={() => onChoose(entry.date)}>
                {formatDate(entry.date, { weekday: "short", month: "short", day: "numeric" })}
                <small>{entry.anticipated ? "Anticipated" : formatDate(entry.date, { year: "numeric" })}</small>
              </button>
            </li>
          ))}
      </ul>
      <div className="a-set-other">
        <label htmlFor={otherId}>Another date</label>
        <input
          id={otherId}
          type="date"
          className="rs-input"
          min={toIsoDay(now)}
          onChange={(event) => {
            const value = event.target.value;
            // Chrome reports half-typed years ("0002-…"); only an upcoming date counts
            if (value.length === 10 && daysUntilTestDate(value, new Date()) >= 0) onChoose(value);
          }}
        />
      </div>
      <p className="a-set-note">Weekend dates are College Board&apos;s. Check your registration for your exact day.</p>
    </>
  );
}

/** The student's latest section scores, with the lowest score standing in for a section not taken yet */
export function latestScores(): { rw: number; math: number; scored: boolean } {
  const history = buildScoreHistory(loadRunHistory().runs, loadPracticeTests());
  const rw = history.rw.at(-1)?.score;
  const math = history.math.at(-1)?.score;
  return { rw: rw ?? 200, math: math ?? 200, scored: rw !== undefined || math !== undefined };
}

function GoalEdit({ goal, onSave, onCancel }: { goal: Goal | null; onSave: (goal: Goal | null) => void; onCancel: () => void }) {
  const id = useId();
  const [{ rw, math, scored }] = useState(latestScores);
  // A goal is above what the student already has
  const least = scored ? Math.min(1600, rw + math + 10) : 400;
  const [draft, setDraft] = useState(() => Math.max(least, goal ? goal.rw + goal.math : 1200));
  return (
    <form
      className="a-goal-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(splitGoal(draft, rw, math));
      }}
    >
      <div className="a-goal-head">
        <label htmlFor={id} className="r-label">
          Goal score
        </label>
        <output htmlFor={id}>{draft}</output>
      </div>
      <input id={id} type="range" min={least} max={1600} step={10} value={draft} autoFocus onChange={(event) => setDraft(Number(event.target.value))} />
      <p className="a-set-note">
        {scored ? "The points left are split evenly between the two sections." : "Split evenly between Reading and Writing and Math."}
      </p>
      <div className="a-goal-actions">
        <button type="submit" className="a-btn a-btn-primary">
          Save goal
        </button>
        <button type="button" className="a-btn a-btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        {goal !== null && (
          <button type="button" className="a-link" onClick={() => onSave(null)}>
            Remove goal
          </button>
        )}
      </div>
    </form>
  );
}

function NameEdit({ start, chosen, onSave, onCancel }: { start: string; chosen: boolean; onSave: (name: string) => void; onCancel: () => void }) {
  const id = useId();
  const [draft, setDraft] = useState(start);
  return (
    <form
      className="a-name-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
    >
      <label htmlFor={id} className="r-label">
        What should we call you?
      </label>
      <input
        id={id}
        className="rs-input"
        type="text"
        autoComplete="nickname"
        maxLength={MAX_NAME}
        autoFocus
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <p className="a-set-note">Only you see it: here, and in the greeting on Today.</p>
      <div className="a-goal-actions">
        <button type="submit" className="a-btn a-btn-primary">
          Save name
        </button>
        <button type="button" className="a-btn a-btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        {chosen && (
          <button type="button" className="a-link" onClick={() => onSave("")}>
            Remove name
          </button>
        )}
      </div>
    </form>
  );
}

/**
 * The student's own settings in one place: the name, the SAT date, the score goal, light or dark, and the answer count.
 * googleName is what the sign-in sent: it shows until the student chooses a name of their own.
 */
export function AccountSettings({ googleName = "", onName }: { googleName?: string; onName?: (name: string | null) => void }) {
  const countId = useId();
  const [open, setOpen] = useState<"name" | "date" | "goal" | "want" | null>(null);
  const [welcome, setWelcome] = useState(loadWelcome);
  const want = welcome?.want ?? [];
  const wantRow = useRef<HTMLButtonElement>(null);
  const [chosen, setChosen] = useState(loadName);
  const nameRow = useRef<HTMLButtonElement>(null);
  const [testDate, setTestDate] = useState(loadTestDate);
  const [goal, setGoal] = useState(loadGoal);
  const [theme, setTheme] = useState(loadThemePreference);
  const [counted, setCounted] = useState(countsAnswers);
  const dateRow = useRef<HTMLButtonElement>(null);
  const goalRow = useRef<HTMLButtonElement>(null);

  // The top bar's light or dark button changes the choice too
  useEffect(() => {
    const watcher = new MutationObserver(() => setTheme(loadThemePreference()));
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watcher.disconnect();
  }, []);

  // The editor leaves the page as it closes, so the keyboard goes back to the row that opened it
  const close = (row: RefObject<HTMLButtonElement | null>) => {
    setOpen(null);
    row.current?.focus();
  };

  const days = testDate === null ? -1 : daysUntilTestDate(testDate, new Date());
  const dateText =
    testDate === null || days < 0
      ? "Not set"
      : days === 0
        ? "Today"
        : // On a narrow phone the line breaks at the dot only, never inside the date or the count
          `${formatDate(testDate, { month: "long", day: "numeric" }).replace(/ /g, "\u00a0")} · ${days}\u00a0${days === 1 ? "day" : "days"}`;

  return (
    <>
      <ul className="a-set" aria-label="Profile">
        <OpenRow
          icon={<UserRound size={18} strokeWidth={1.8} />}
          title="Name"
          value={chosen ?? (googleName || "Not set")}
          open={open === "name"}
          onToggle={() => setOpen(open === "name" ? null : "name")}
          rowRef={nameRow}
          clip
        >
          <NameEdit
            start={chosen ?? googleName}
            chosen={chosen !== null}
            onSave={(name) => {
              saveName(name);
              const kept = loadName();
              setChosen(kept);
              onName?.(kept);
              close(nameRow);
            }}
            onCancel={() => close(nameRow)}
          />
        </OpenRow>
      </ul>

      <ul className="a-set" aria-label="Study plan">
        <OpenRow
          icon={<CalendarDays size={18} strokeWidth={1.8} />}
          title="SAT date"
          value={dateText}
          open={open === "date"}
          onToggle={() => setOpen(open === "date" ? null : "date")}
          rowRef={dateRow}
        >
          <DatePick
            testDate={testDate}
            onChoose={(iso) => {
              saveTestDate(iso);
              setTestDate(iso);
              close(dateRow);
            }}
          />
        </OpenRow>
        <OpenRow
          icon={<Target size={18} strokeWidth={1.8} />}
          title="Score goal"
          value={goal ? String(goal.rw + goal.math) : "Not set"}
          open={open === "goal"}
          onToggle={() => setOpen(open === "goal" ? null : "goal")}
          rowRef={goalRow}
        >
          <GoalEdit
            goal={goal}
            onSave={(next) => {
              saveGoal(next);
              setGoal(next);
              close(goalRow);
            }}
            onCancel={() => close(goalRow)}
          />
        </OpenRow>
        <OpenRow
          icon={<ListChecks size={18} strokeWidth={1.8} />}
          title="Working on"
          value={want.map((one) => WANT_NAMES[one]).join(", ") || "Not set"}
          open={open === "want"}
          onToggle={() => setOpen(open === "want" ? null : "want")}
          rowRef={wantRow}
          clip
        >
          <div className="a-set-dates" role="group" aria-label="Working on">
            {WANTS.map((one) => (
              <button
                key={one}
                type="button"
                className="a-set-date"
                aria-pressed={want.includes(one)}
                onClick={() => {
                  saveWelcome({ ...welcome, want: want.includes(one) ? want.filter((other) => other !== one) : [...want, one] });
                  setWelcome(loadWelcome());
                }}
              >
                {WANT_NAMES[one]}
              </button>
            ))}
          </div>
          <p className="a-set-note">With Reading and Writing or Math, Today starts with it until RepSAT has measured your skills. With Vocabulary, the word cards come first. With Full practice tests, your weekly test is a full one.</p>
        </OpenRow>
      </ul>

      <ul className="a-set" aria-label="Preferences">
        <li className="a-set-row a-set-wrap">
          <span className="a-set-ic" aria-hidden="true">
            <SunMoon size={18} strokeWidth={1.8} />
          </span>
          <span className="a-set-name">Appearance</span>
          <span className="a-seg" role="group" aria-label="Appearance">
            {THEMES.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={theme === value}
                onClick={() => {
                  saveThemePreference(value);
                  setTheme(value);
                }}
              >
                {label}
              </button>
            ))}
          </span>
        </li>
        {COUNT_URL && (
          <li className="a-set-row">
            <span className="a-set-ic" aria-hidden="true">
              <ChartColumn size={18} strokeWidth={1.8} />
            </span>
            <span className="a-set-name">
              <label htmlFor={countId}>Count my answers</label>
              <small>
                Without your name. <Link to="/privacy#counts-heading">What is counted</Link>
              </small>
            </span>
            <input
              id={countId}
              type="checkbox"
              role="switch"
              className="a-switch"
              checked={counted}
              onChange={() => {
                setCountsAnswers(!counted);
                setCounted(countsAnswers());
              }}
            />
          </li>
        )}
      </ul>
    </>
  );
}
