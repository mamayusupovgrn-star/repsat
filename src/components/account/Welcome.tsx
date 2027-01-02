import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Check } from "lucide-react";
import { SAT_TEST_DATES } from "../../config/sat-dates";
import { toIsoDay } from "../../progress/dates";
import { loadGoal, saveGoal, splitGoal } from "../../progress/goal";
import { greetingName, loadName, MAX_NAME, saveName } from "../../progress/name";
import { HEARD_FROM, type HeardFrom, loadWelcome, saveWelcome, startSection, type Want, WANT_NAMES, wants, WANTS } from "../../progress/welcome";
import { daysUntilTestDate, loadTestDate, saveTestDate } from "../../storage/storage-service";
import { heardFrom } from "../../sync/runtime";
import { Liquid } from "../app/Liquid";
import { formatDate } from "../home/TestDateCard";
import { latestScores } from "./AccountSettings";

const QUESTIONS = 5;

const WANT_HINTS: Record<Want, string> = {
  rw: "Grammar, evidence and main ideas",
  math: "Algebra, functions and geometry",
  words: "SAT words, a few a day",
  tests: "Timed, with a score",
};

const FROM_NAMES: Record<HeardFrom, string> = {
  search: "Google search",
  friend: "Friend or classmate",
  teacher: "Teacher or tutor",
  telegram: "Telegram",
  social: "Instagram or TikTok",
  youtube: "YouTube",
  other: "Somewhere else",
};

const daysAway = (days: number) => (days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"}`);

/**
 * A few questions for a student who has just signed in, one to a screen. Each answer is saved as the student goes
 * on, any of them can be skipped, and they are asked once: the Account page has every answer to change later.
 */
export function Welcome({ googleName, onClose }: { googleName: string; onClose: () => void }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(() => loadName() ?? googleName);
  const [want, setWant] = useState<Want[]>(() => loadWelcome()?.want ?? []);
  // undefined: not touched, so a date set earlier stays. null: not sure yet.
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [{ rw, math, scored }] = useState(latestScores);
  // A goal is above what the student already has
  const least = scored ? Math.min(1600, rw + math + 10) : 400;
  const [goal, setGoal] = useState(() => {
    const kept = loadGoal();
    return Math.max(least, kept ? kept.rw + kept.math : 1200);
  });
  const [from, setFrom] = useState<HeardFrom | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Each screen replaces the last one, so the keyboard and a screen reader are taken to its question.
  // Not the first: the page has only just arrived, and the app has put the keyboard at its start.
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) heading.current?.focus();
    shown.current = true;
  }, [step]);

  const now = new Date();
  const dates = SAT_TEST_DATES.filter(({ date }) => daysUntilTestDate(date, now) >= 0).slice(0, 3);
  const chosenDate = picked === undefined ? loadTestDate() : picked;

  /** On to the next screen, with this one's answer saved unless it was skipped */
  const go = (keep: boolean) => {
    if (keep) {
      const called = name.trim();
      // Google's own name isn't the student's choice until they change it
      if (step === 0 && called && called !== googleName) saveName(called);
      if (step === 1) saveWelcome({ ...loadWelcome(), want });
      if (step === 2 && typeof picked === "string") saveTestDate(picked);
      if (step === 3) saveGoal(splitGoal(goal, rw, math));
      if (step === 4 && from) heardFrom(from);
    }
    // Finished or passed over, the questions are not asked again
    if (step + 1 === QUESTIONS) saveWelcome({ want: loadWelcome()?.want ?? [], done: toIsoDay(new Date()) });
    setStep(step + 1);
  };

  const top = (
    <div className="a-wel-top">
      {step > 0 && step < QUESTIONS ? (
        <button type="button" className="a-wel-back" aria-label="Back" onClick={() => setStep(step - 1)}>
          <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
        </button>
      ) : (
        <span className="a-wel-gap" />
      )}
      <span className="a-wel-bar" aria-hidden="true">
        <span style={{ width: `${(step / QUESTIONS) * 100}%` }} />
      </span>
      {step < QUESTIONS ? (
        <>
          <p className="sr-only">
            Question {step + 1} of {QUESTIONS}
          </p>
          <button type="button" className="a-wel-skip" onClick={() => go(false)}>
            Skip
          </button>
        </>
      ) : (
        <span className="a-wel-gap" />
      )}
    </div>
  );

  const question = (text: string) => (
    <h1 ref={heading} tabIndex={-1} className="a-wel-q">
      {text}
    </h1>
  );

  let body;
  if (step === 0) {
    body = (
      <>
        {question("Welcome to RepSAT")}
        <p className="a-wel-sub">Five quick questions, so RepSAT fits you. You can skip any of them.</p>
        <label className="a-wel-label" htmlFor="welcome-name">
          What should we call you?
        </label>
        <input
          id="welcome-name"
          className="rs-input"
          type="text"
          autoComplete="nickname"
          maxLength={MAX_NAME}
          value={name}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") go(true);
          }}
        />
      </>
    );
  } else if (step === 1) {
    body = (
      <>
        {question("What do you want to get better at?")}
        <p className="a-wel-sub">Pick as many as you like.</p>
        <div className="a-wel-ops" role="group" aria-label="What to get better at">
          {WANTS.map((one) => (
            <button
              key={one}
              type="button"
              className="a-wel-op"
              aria-pressed={want.includes(one)}
              onClick={() => setWant(want.includes(one) ? want.filter((other) => other !== one) : WANTS.filter((other) => other === one || want.includes(other)))}
            >
              <span>
                <b>{WANT_NAMES[one]}</b> <small>{WANT_HINTS[one]}</small>
              </span>
              <span className="a-wel-ck" aria-hidden="true">
                <Check size={14} strokeWidth={2.6} />
              </span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        {question("When is your SAT?")}
        <p className="a-wel-sub">These are the next official test dates.</p>
        <div className="a-wel-ops a-wel-dates" role="group" aria-label="Test dates">
          {dates.map(({ date }) => {
            const days = daysUntilTestDate(date, now);
            return (
              <button key={date} type="button" className="a-wel-op" aria-pressed={chosenDate === date} onClick={() => setPicked(date)}>
                <b>{formatDate(date, { month: "short", day: "numeric" })}</b>
                <small>{days === 0 ? "Today" : `In ${daysAway(days)}`}</small>
              </button>
            );
          })}
          <button type="button" className="a-wel-op" aria-pressed={picked === null} onClick={() => setPicked(null)}>
            <b>Not sure</b>
            <small>I&apos;ll pick it later</small>
          </button>
        </div>
      </>
    );
  } else if (step === 3) {
    const split = splitGoal(goal, rw, math);
    body = (
      <>
        {question("What score are you aiming for?")}
        <div className="a-wel-goal">
          <span className="a-wel-glass" aria-hidden="true">
            <Liquid level={(goal - 400) / 1200} />
          </span>
          <div>
            <p className="a-wel-num a-num">{goal}</p>
            <p className="a-wel-sub">
              Reading and Writing {split.rw} · Math {split.math}
            </p>
            <input type="range" aria-label="Goal score" min={least} max={1600} step={10} value={goal} onChange={(event) => setGoal(Number(event.target.value))} />
          </div>
        </div>
      </>
    );
  } else if (step === 4) {
    body = (
      <>
        {question("How did you hear about RepSAT?")}
        <p className="a-wel-sub">It tells us where students find us. Your answer is counted without your name.</p>
        <div className="a-wel-ops a-wel-two" role="group" aria-label="Where you heard about RepSAT">
          {HEARD_FROM.map((one) => (
            <button key={one} type="button" className="a-wel-op" aria-pressed={from === one} onClick={() => setFrom(from === one ? null : one)}>
              <span>
                <b>{FROM_NAMES[one]}</b>
              </span>
              <span className="a-wel-ck" aria-hidden="true">
                <Check size={14} strokeWidth={2.6} />
              </span>
            </button>
          ))}
        </div>
      </>
    );
  } else {
    const who = greetingName(googleName || null);
    const testDate = loadTestDate();
    const days = testDate === null ? -1 : daysUntilTestDate(testDate, now);
    const kept = loadGoal();
    const first = startSection();
    const lines: Array<[string, string]> = [];
    if (testDate !== null && days >= 0) lines.push(["Your SAT", days === 0 ? "Today" : `${formatDate(testDate, { month: "long", day: "numeric" })} · ${daysAway(days)}`]);
    if (kept) lines.push(["Your goal", String(kept.rw + kept.math)]);
    const starts = [wants("words") && "Word cards", first && WANT_NAMES[first]].filter(Boolean).join(", then ");
    if (starts) lines.push(["Today starts with", starts]);
    if (wants("tests")) lines.push(["Your weekly test", "A full practice test"]);
    body = (
      <>
        {question(`You're all set${who ? `, ${who}` : ""}`)}
        <p className="a-wel-sub">{lines.length > 0 ? "You can change any of this on your Account page." : "You can set your SAT date and your goal on your Account page at any time."}</p>
        {lines.length > 0 && (
          <ul className="a-wel-sum" aria-label="Your plan">
            {lines.map(([label, value]) => (
              <li key={label}>
                <span>{label}</span>
                <b className="a-num">{value}</b>
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <section className="a-wel" aria-label="Welcome questions">
      {top}
      <div key={step} className="a-wel-body">
        {body}
      </div>
      {step < QUESTIONS ? (
        <button type="button" className="a-btn a-btn-primary a-wel-go" onClick={() => go(true)}>
          Continue
        </button>
      ) : (
        <>
          <button type="button" className="a-btn a-btn-primary a-wel-go" onClick={() => navigate("/app")}>
            Start today&apos;s practice
          </button>
          <p className="a-wel-end">
            <button type="button" className="rs-link" onClick={onClose}>
              Go to my account
            </button>
          </p>
        </>
      )}
    </section>
  );
}
