import { useId, useLayoutEffect, useRef, useState, type Ref } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { SAT_TEST_DATES } from "../../config/sat-dates";
import { isThisWeek } from "../../progress/dates";
import { isSatOver } from "../../progress/sat-days";
import { canMove } from "../app/can-move";
import { type CompletedRunRecord, isFinished } from "../../storage/storage-schema";
import {
  daysUntilTestDate,
  saveTestDate,
} from "../../storage/storage-service";

/** Full modules a week the plan aims for: the one Today asks for */
export const WEEKLY_RUN_GOAL = 1;

export interface PracticePlan {
  /** Full modules finished since Monday; a full practice test has four */
  runsThisWeek: number;
  /** Full modules that fit before test day at the weekly goal */
  runsAhead: number;
}

export function buildPracticePlan(
  daysLeft: number,
  runs: Pick<CompletedRunRecord, "completedAtEpochMs" | "build">[],
  now: Date,
): PracticePlan {
  return {
    runsThisWeek: runs.filter((run) => isThisWeek(run.completedAtEpochMs, now) && !run.build?.includes("-short-")).length,
    runsAhead: Math.max(1, Math.round((daysLeft * WEEKLY_RUN_GOAL) / 7)),
  };
}

function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", options).format(parseIsoDate(iso));
}

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function WeekDots({ done }: { done: number }) {
  return (
    <span className="rs-dots" aria-hidden="true">
      {Array.from({ length: WEEKLY_RUN_GOAL }, (_, i) => (
        <span key={i} data-done={i < done} />
      ))}
    </span>
  );
}

export interface TestDateCardProps {
  runs: CompletedRunRecord[];
  testDate: string | null;
  onTestDate: (iso: string) => void;
  open: boolean;
  onOpen: (open: boolean) => void;
  chipRef: Ref<HTMLButtonElement>;
}

/**
 * The student's SAT date as a compact chip; opening it reveals the countdown,
 * official dates to pick from and the weekly practice plan.
 */
export function TestDateCard({ runs, testDate, onTestDate, open, onOpen, chipRef }: TestDateCardProps) {
  const [editing, setEditing] = useState(false);
  const [otherDate, setOtherDate] = useState(false);
  const drawerId = useId();
  const drawer = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);

  // The panel takes or gives back its room at once, and the rest of the page slides to its new place.
  // A browser slides it without laying the page out again, which growing the panel did on every frame
  useLayoutEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    const panel = drawer.current;
    if (!panel || !canMove()) return;
    const by = panel.offsetHeight * (open ? -1 : 1);
    if (!by) return;
    const easing = getComputedStyle(panel).getPropertyValue("--move").trim() || "ease-out";
    for (let part: Element | null = panel; part && !part.matches(".a-page, main"); part = part.parentElement) {
      for (let next = part.nextElementSibling; next; next = next.nextElementSibling) {
        next.animate?.([{ transform: `translateY(${by}px)` }, { transform: "translateY(0)" }], { duration: 450, easing });
      }
    }
  }, [open]);

  const now = new Date();
  const days = testDate === null ? null : daysUntilTestDate(testDate, now);
  const hasUpcomingDate = testDate !== null && days !== null && days >= 0;
  const plan = hasUpcomingDate ? buildPracticePlan(days, runs.filter(isFinished), now) : null;

  const choose = (iso: string) => {
    saveTestDate(iso);
    onTestDate(iso);
    setEditing(false);
    setOtherDate(false);
  };

  let chipLabel;
  if (!hasUpcomingDate) {
    chipLabel = <span>Set your SAT date</span>;
  } else if (days === 0) {
    chipLabel = <span>Your SAT is today</span>;
  } else {
    chipLabel = (
      <span>
        <strong className="rs-chip-num">{days}</strong> {days === 1 ? "day" : "days"} to your SAT
        <span className="rs-chip-soft"> · {formatDate(testDate, { month: "short", day: "numeric" })}</span>
      </span>
    );
  }

  return (
    <div className="rs-date" data-keep={open || undefined}>
      <button
        ref={chipRef}
        type="button"
        className="rs-chip"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => onOpen(!open)}
      >
        <CalendarDays size={16} strokeWidth={1.75} aria-hidden="true" />
        {chipLabel}
        {plan && days !== null && days > 3 && <WeekDots done={plan.runsThisWeek} />}
        <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" className="rs-chip-chev" />
      </button>

      <div ref={drawer} id={drawerId} className="rs-drawer" data-open={open} inert={!open}>
        <div className="rs-drawer-clip">
          {hasUpcomingDate && !editing ? (
            <section aria-labelledby="test-date-heading" className="rs-panel rs-panel-count">
              <div className="rs-panel-main">
                <h2 id="test-date-heading" className="rs-label">
                  Your SAT
                </h2>
                {days === 0 ? (
                  <p className="rs-today">Your SAT is today. {isSatOver(testDate, now) ? "Well done." : "Good luck."}</p>
                ) : (
                  <p className="rs-count">
                    <span className="rs-days">{days}</span>
                    <span className="rs-unit">{days === 1 ? "day" : "days"} to go</span>
                  </p>
                )}
                <p className="rs-panel-sub">
                  {formatDate(testDate, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
                  {days >= 14 && ` · about ${Math.floor(days / 7)} weeks`}
                </p>
              </div>

              {/* The day before is for rest, not for one more module */}
              {days > 1 && plan && (
                <>
                  {/* The last days are for a light review */}
                  {days > 3 && (
                    <div className="rs-panel-stat">
                      <p className="rs-label">This week</p>
                      <p className="rs-stat">
                        <WeekDots done={plan.runsThisWeek} />
                        {plan.runsThisWeek === 0 ? "0 of 1 module" : `${plan.runsThisWeek} ${plan.runsThisWeek === 1 ? "module" : "modules"} done`}
                      </p>
                      <p className="rs-panel-note">
                        At one full module a week, about {plan.runsAhead} more {plan.runsAhead === 1 ? "fits" : "fit"} before test day.
                      </p>
                    </div>
                  )}
                  <RegistrationStat testDate={testDate} now={now} />
                </>
              )}

              <button type="button" className="rs-link rs-panel-action" onClick={() => setEditing(true)}>
                Change date
              </button>
            </section>
          ) : (
            <section aria-labelledby="test-date-heading" className="rs-panel rs-panel-pick">
              <div className="rs-pick-head">
                <div>
                  <h2 id="test-date-heading" className="rs-panel-title">
                    When is your SAT?
                  </h2>
                  <p className="rs-panel-note">Pick your test day for a countdown and a weekly plan.</p>
                </div>
                {editing && hasUpcomingDate && (
                  <button type="button" className="rs-link" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                )}
              </div>

              <ul className="rs-options" aria-label="Official SAT dates">
                {SAT_TEST_DATES.filter((entry) => daysUntilTestDate(entry.date, now) >= 0)
                  .slice(0, 6)
                  .map((entry) => (
                    <li key={entry.date}>
                      <button
                        type="button"
                        className="rs-option"
                        aria-pressed={testDate === entry.date}
                        onClick={() => choose(entry.date)}
                      >
                        <span className="rs-option-day">
                          {formatDate(entry.date, { weekday: "short", month: "short", day: "numeric" })}
                        </span>
                        <span className="rs-option-note">
                          {entry.anticipated ? "Anticipated" : formatDate(entry.date, { year: "numeric" })}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>

              <div className="rs-pick-foot">
                {otherDate ? (
                  <label className="rs-other">
                    <span>Other date</span>
                    <input
                      type="date"
                      className="rs-input"
                      min={toIsoDate(now)}
                      autoFocus
                      onChange={(event) => {
                        const value = event.target.value;
                        // Chrome reports half-typed years ("0002-…"); only an upcoming date counts.
                        if (value.length !== 10 || daysUntilTestDate(value, new Date()) < 0) return;
                        choose(value);
                      }}
                    />
                  </label>
                ) : (
                  <button type="button" className="rs-link" onClick={() => setOtherDate(true)}>
                    School Day or another date
                  </button>
                )}
                <p className="rs-source">Official weekend dates from College Board. Check your registration for your exact day.</p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function RegistrationStat({ testDate, now }: { testDate: string; now: Date }) {
  const official = SAT_TEST_DATES.find((entry) => entry.date === testDate);
  const registerBy =
    official?.registerBy && daysUntilTestDate(official.registerBy, now) >= 0 ? official.registerBy : null;

  return (
    <div className="rs-panel-stat">
      <p className="rs-label">Registration</p>
      {registerBy ? (
        <p className="rs-stat">
          Register by {formatDate(registerBy, { month: "long", day: "numeric" })}
        </p>
      ) : (
        <p className="rs-stat">{official ? "Deadline passed" : "Your own date"}</p>
      )}
      <p className="rs-panel-note">Check your College Board account for your exact test center and day.</p>
    </div>
  );
}
