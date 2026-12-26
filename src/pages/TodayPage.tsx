import { useState } from "react";
import { Row } from "../components/app/Row";
import { useRunStarter } from "../components/app/useRunStarter";
import { TestDateCard } from "../components/home/TestDateCard";
import { KeepGoingCard } from "../components/today/KeepGoingCard";
import { TodayPlan, type PlanItem } from "../components/today/TodayPlan";
import { StreakCard } from "../components/today/StreakCard";
import { WeakTopicsCard } from "../components/today/WeakTopicsCard";
import { computeStreak, loadActivity } from "../progress/activity";
import { loadDailyAttempts } from "../progress/daily";
import { toIsoDay } from "../progress/dates";
import { findQuestionInfo, MODULE_NUMBERS, moduleRunUrl, type ModuleNumber } from "../data/questions";
import { dueMistakeIds, loadMistakes } from "../progress/mistakes";
import { buildDomainStats } from "../progress/stats";
import { runResult, runScore } from "../progress/score-history";
import { loadTopicAnswers } from "../progress/topic-answers";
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
    const answers = loadTopicAnswers();
    return {
      now,
      today,
      daily: loadDailyAttempts()[today],
      due: dueMistakeIds(queue, today).filter((id) => findQuestionInfo(id)).length,
      queued: Object.keys(queue).filter((id) => findQuestionInfo(id)).length,
      log,
      streak: computeStreak(log, today),
      stats: buildDomainStats(runs, answers),
      answers,
      section: suggestSection(runs, now),
      runToday: runs.find((run) => toIsoDay(new Date(run.completedAtEpochMs)) === today),
    };
  });

  const items: PlanItem[] = [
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
          idle: true,
        },
    view.runToday && view.runToday.runType !== "intro"
      ? {
          key: "module",
          title: view.runToday.moduleTitle,
          note: `Done today · ${runScore(view.runToday) ? "about " : ""}${runResult(view.runToday)}`,
          done: true,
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
            onStart: () => start(moduleRunUrl(view.section, "timed", nextSet)),
          };
        })(),
  ];

  const lastRun = runs[0];

  return (
    <>
      <div className="a-page">
        <header>
          <p className="a-sub">{view.now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="a-h1">{greetingFor(view.now)}</h1>
          <TestDateCard runs={runs} />
        </header>
        {resumeBanner}
        <TodayPlan items={items} />
        <KeepGoingCard answers={view.answers} />
        <StreakCard log={view.log} today={view.today} current={view.streak.current} longest={view.streak.longest} />
        <WeakTopicsCard stats={view.stats} />
        <section className="a-card" aria-labelledby="last-run">
          <h2 id="last-run" className="a-h2">
            Last test
          </h2>
          <ul className="a-list">
            <li>
              {lastRun ? (
                <Row
                  title={lastRun.moduleTitle}
                  note={new Date(lastRun.completedAtEpochMs).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  side={runResult(lastRun)}
                  to={`/review/${lastRun.runId}`}
                />
              ) : (
                <Row title="Choose a module" note="No tests yet. A full module takes about 35 minutes." to="/practice#modules" />
              )}
            </li>
          </ul>
        </section>
      </div>
      {dialogs}
    </>
  );
}
