import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useRunStarter } from "../components/app/useRunStarter";
import { TestDateCard } from "../components/home/TestDateCard";
import { TodayChecklist, type ChecklistItem } from "../components/today/TodayChecklist";
import { StreakCard } from "../components/today/StreakCard";
import { WeakTopicsCard } from "../components/today/WeakTopicsCard";
import { computeStreak, loadActivity } from "../progress/activity";
import { loadDailyAttempts } from "../progress/daily";
import { toIsoDay } from "../progress/dates";
import { findQuestion, MODULE_NUMBERS, moduleRunUrl, type ModuleNumber } from "../data/questions";
import { dueMistakeIds, loadMistakes } from "../progress/mistakes";
import { buildDomainStats } from "../progress/stats";
import { greetingFor, suggestSection } from "../progress/today";
import { usePageMeta } from "../components/app/usePageMeta";

const SECTION_NAMES = { rw: "Reading & Writing", math: "Math" } as const;
const SECTION_SIZES = { rw: 27, math: 22 } as const;

export function TodayPage() {
  usePageMeta("Today");
  const { runs, start, resumeBanner, dialogs } = useRunStarter();
  const [view] = useState(() => {
    const now = new Date();
    const today = toIsoDay(now);
    const queue = loadMistakes();
    const log = loadActivity();
    return {
      now,
      today,
      daily: loadDailyAttempts()[today],
      due: dueMistakeIds(queue, today).filter((id) => findQuestion(id)).length,
      queued: Object.keys(queue).filter((id) => findQuestion(id)).length,
      log,
      streak: computeStreak(log, today),
      stats: buildDomainStats(runs),
      section: suggestSection(runs, now),
      runToday: runs.find((run) => toIsoDay(new Date(run.completedAtEpochMs)) === today),
    };
  });

  const items: ChecklistItem[] = [
    {
      key: "daily",
      title: "Daily question",
      note: view.daily
        ? view.daily.correct
          ? "Done. You got it right"
          : "Done. It's in your mistakes now"
        : "One question, about two minutes",
      done: Boolean(view.daily),
      to: "/daily",
    },
    view.due > 0
      ? {
          key: "mistakes",
          title: `Review ${view.due} ${view.due === 1 ? "mistake" : "mistakes"}`,
          note: "Questions you missed, back for another try",
          done: false,
          to: "/mistakes/review",
        }
      : {
          key: "mistakes",
          title: "No mistakes due",
          note: view.queued > 0 ? "The next review comes up soon" : "Questions you miss come back here",
          done: true,
        },
    view.runToday && view.runToday.runType !== "intro"
      ? {
          key: "module",
          title: view.runToday.moduleTitle,
          note: `Done today · ${view.runToday.correctCount}/${view.runToday.totalQuestions}`,
          done: true,
          subject: view.runToday.runType,
          to: `/review/${view.runToday.runId}`,
        }
      : (() => {
          const completedSets = new Set(
            runs
              .filter((r) => r.runType === view.section && !r.build && r.correctCount !== null)
              .map((r) => r.moduleNumber ?? 1),
          );
          const nextSet: ModuleNumber =
            MODULE_NUMBERS.find((n) => !completedSets.has(n)) ?? 1;
          return {
            key: "module" as const,
            title:
              nextSet === 1
                ? `${SECTION_NAMES[view.section]} module`
                : `${SECTION_NAMES[view.section]} module · Set ${nextSet}`,
            note: `Practiced least this week · ${SECTION_SIZES[view.section]} questions`,
            done: false,
            subject: view.section,
            onStart: () => start(moduleRunUrl(view.section, "timed", nextSet)),
          };
        })(),
  ];

  const lastRun = runs[0];

  return (
    <>
      {resumeBanner}
      <div className="a-page">
        <div className="rs-hero a-today-hero">
          <div className="rs-hero-text">
            <h1 className="a-h1">{greetingFor(view.now)}</h1>
            <p className="a-lede">
              {view.now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}. Here is
              today's practice.
            </p>
          </div>
          <TestDateCard runs={runs} />
        </div>

        <div className="a-today">
          <TodayChecklist items={items} />
          <StreakCard log={view.log} today={view.today} current={view.streak.current} longest={view.streak.longest} />
          <WeakTopicsCard stats={view.stats} />
          <section className="a-card a-rise" aria-labelledby="last-run" style={{ "--i": 4 } as React.CSSProperties}>
            <div className="a-card-head">
              <h2 id="last-run" className="a-h2">
                Last test
              </h2>
              {lastRun && (
                <span className="a-sub">
                  {new Date(lastRun.completedAtEpochMs).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              )}
            </div>
            {lastRun ? (
              <>
                <p className="a-last">
                  <span className="a-dot" data-subject={lastRun.runType} />
                  <span>{lastRun.moduleTitle}</span>
                  <strong className="a-num">
                    {lastRun.correctCount}/{lastRun.totalQuestions}
                  </strong>
                </p>
                <Link to={`/review/${lastRun.runId}`} className="a-link">
                  Review answers <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <p className="a-empty">No tests yet. A full module takes about 35 minutes.</p>
                <Link to="/practice" className="a-link">
                  Choose a module <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                </Link>
              </>
            )}
          </section>
        </div>
      </div>
      {dialogs}
    </>
  );
}
