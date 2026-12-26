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
import { findQuestionInfo, getBankInfo, moduleRunUrl } from "../data/questions";
import { loadPracticeTests, SECTION_NAMES as TEST_SECTIONS } from "../practice-test/store";
import { loadMistakes, todaysReviews } from "../progress/mistakes";
import { buildDomainStats } from "../progress/stats";
import { runResult, runScore } from "../progress/score-history";
import { loadTopicAnswers } from "../progress/topic-answers";
import { nextUp } from "../progress/next-test";
import { greetingFor, testsThisWeek } from "../progress/today";
import { isFinished } from "../storage/storage-schema";
import { usePageMeta } from "../components/app/usePageMeta";

const SECTION_NAMES = { rw: "Reading & Writing", math: "Math" } as const;
const SECTION_SIZES = { rw: "27 questions", math: "22 questions" } as const;
const SECTION_TIMES = { rw: "32 minutes", math: "35 minutes" } as const;

export function TodayPage() {
  usePageMeta("Today");
  const { runs, start, resumeBanner, dialogs } = useRunStarter();
  const [view] = useState(() => {
    const now = new Date();
    const today = toIsoDay(now);
    const queue = loadMistakes();
    const log = loadActivity();
    const answers = loadTopicAnswers();
    const tests = loadPracticeTests();
    return {
      now,
      today,
      daily: loadDailyAttempts()[today],
      reviews: todaysReviews(queue, today),
      queued: Object.keys(queue).filter((id) => findQuestionInfo(id)).length,
      log,
      streak: computeStreak(log, today),
      stats: buildDomainStats(runs, answers),
      answers,
      next: nextUp(runs, tests, now),
      current: tests.find((test) => test.completedAtEpochMs === undefined),
      week: testsThisWeek(runs, now),
      runToday: runs.find((run) => isFinished(run) && toIsoDay(new Date(run.completedAtEpochMs)) === today),
    };
  });

  const { ids, done, waiting } = view.reviews;
  const wait = waiting > 0 ? `${waiting} more can wait until tomorrow` : null;
  const mistakes = (count: number) => `${count} ${count === 1 ? "mistake" : "mistakes"}`;
  let reviews: PlanItem = {
    key: "mistakes",
    title: "No mistakes due",
    note: view.queued > 0 ? "The next review comes up soon" : "Questions you miss come back here",
    done: view.queued > 0,
    idle: true,
  };
  if (ids.length > 0) {
    reviews = {
      key: "mistakes",
      title: `Review ${mistakes(ids.length)}`,
      note: wait ?? "Questions you missed, back for another try",
      done: false,
      to: "/mistakes/review?today=1",
    };
  } else if (done > 0) {
    reviews = { key: "mistakes", title: `${mistakes(done)} reviewed`, note: wait ?? "Nothing else is due today", done: true, to: "/mistakes" };
  }

  const { next } = view;
  let nextTestItem: PlanItem;
  if (next.kind === "full") {
    const only = view.current?.sections.length === 1 ? view.current.sections[0] : null;
    nextTestItem = {
      key: "module",
      title: only ? `Practice test · ${TEST_SECTIONS[only]}` : "Full practice test",
      note: next.underway ? "Go on where you stopped" : "98 questions · 2 h 14 min",
      done: false,
      to: next.underway ? "/test" : "/practice#test",
    };
  } else {
    const { section, moduleNumber, build } = next;
    const least = view.week[section] < view.week[section === "rw" ? "math" : "rw"];
    const set = moduleNumber === 1 ? "" : ` · Set ${moduleNumber}`;
    nextTestItem = {
      key: "module",
      title: build ? getBankInfo(section, 1, build).title : `${SECTION_NAMES[section]} module${set}`,
      note: least ? `Practiced least this week · ${SECTION_SIZES[section]}` : `${SECTION_SIZES[section]} · ${SECTION_TIMES[section]}`,
      done: false,
      onStart: () => start(moduleRunUrl(section, "timed", moduleNumber, build)),
    };
  }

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
    reviews,
    ...(runs.length === 0
      ? [
          {
            key: "tour",
            title: "Intro tour of the test",
            note: "4 questions, no clock, about 3 to 5 minutes",
            done: false,
            idle: true,
            onStart: () => start("/run/intro"),
          },
        ]
      : []),
    view.runToday && view.runToday.runType !== "intro"
      ? {
          key: "module",
          title: view.runToday.moduleTitle,
          note: `Done today · ${runScore(view.runToday) ? "about " : ""}${runResult(view.runToday)}`,
          done: true,
          to: `/review/${view.runToday.runId}`,
        }
      : nextTestItem,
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
