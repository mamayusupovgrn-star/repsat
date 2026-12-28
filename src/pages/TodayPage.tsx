import { useRef, useState } from "react";
import { Row } from "../components/app/Row";
import { runUrl, useRunStarter } from "../components/app/useRunStarter";
import { SyncNudge } from "../components/sync/SyncNudge";
import { TestDateCard } from "../components/home/TestDateCard";
import { KeepGoingCard } from "../components/today/KeepGoingCard";
import { TodayPlan, type PlanItem } from "../components/today/TodayPlan";
import { SatDay } from "../components/today/SatDay";
import { StreakCard } from "../components/today/StreakCard";
import { WeakTopicsCard } from "../components/today/WeakTopicsCard";
import { computeStreak, loadActivity } from "../progress/activity";
import { loadDailyAttempts } from "../progress/daily";
import { toIsoDay } from "../progress/dates";
import { findQuestionInfo, getBankInfo, moduleRunUrl } from "../data/questions";
import { loadPracticeTests, testName } from "../practice-test/store";
import { DAILY_REVIEWS, loadMistakes, todaysReviews } from "../progress/mistakes";
import { buildDomainStats } from "../progress/stats";
import { loadDailyAnswers } from "../progress/daily-answers";
import { isTaken, listTests, testResult } from "../progress/test-list";
import { loadTopicAnswers } from "../progress/topic-answers";
import { loadSatDays, satMoment, saveSatDays } from "../progress/sat-days";
import { nextUp } from "../progress/next-test";
import { greetingFor, testsThisWeek } from "../progress/today";
import { loadTestDate } from "../storage/storage-service";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

/** Questions answered before losing them would hurt */
const WORTH_KEEPING = 10;

const SECTION_SIZES = { rw: "27 questions", math: "22 questions" } as const;
const SECTION_TIMES = { rw: "32 minutes", math: "35 minutes" } as const;

export function TodayPage() {
  usePageMeta(...PAGES["/app"]);
  const { activeRun, runs, start, resumeBanner, dialogs } = useRunStarter();
  const [testDate, setTestDate] = useState(loadTestDate);
  const [dateOpen, setDateOpen] = useState(false);
  const chipRef = useRef<HTMLButtonElement>(null);
  const [over, setOver] = useState(() => loadSatDays(testDate).over);
  const [finished, setFinished] = useState(false);
  const [view] = useState(() => {
    const now = new Date();
    const today = toIsoDay(now);
    const queue = loadMistakes();
    const log = loadActivity();
    const answers = loadTopicAnswers();
    const tests = loadPracticeTests();
    const current = tests.find((test) => test.completedAtEpochMs === undefined);
    const entries = listTests(runs, tests);
    // A full test isn't done for today while it has modules left
    const open = Object.values(current?.modules ?? {}).map((module) => module.runId);
    return {
      now,
      today,
      daily: loadDailyAttempts()[today],
      queue,
      queued: Object.keys(queue).filter((id) => findQuestionInfo(id)).length,
      log,
      streak: computeStreak(log, today),
      stats: buildDomainStats(runs, answers, loadDailyAnswers()),
      answers,
      next: nextUp(runs, tests, now),
      current,
      last: entries.at(0),
      week: testsThisWeek(runs, now),
      testToday: entries.find((test) => isTaken(test) && !open.includes(test.id) && toIsoDay(new Date(test.atEpochMs)) === today),
    };
  });

  const moment = over ? null : satMoment(testDate, view.today);
  // Read again when the date changes: the days around the SAT ask for fewer
  const { ids, done, waiting } = todaysReviews(view.queue, view.today);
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
      note: waiting > 0 ? `${DAILY_REVIEWS} a day is enough, the oldest first` : "Questions you missed, back for another try",
      done: false,
      to: "/mistakes/review?today=1",
    };
  } else if (done > 0) {
    reviews = { key: "mistakes", title: `${mistakes(done)} reviewed`, note: waiting > 0 ? "That's enough for today" : "Nothing else is due today", done: true, to: "/mistakes" };
  }

  const { next } = view;
  let nextTestItem: PlanItem;
  if (next.kind === "full") {
    nextTestItem = {
      key: "module",
      title: view.current ? testName(view.current) : "Full practice test",
      note: next.underway ? "Go on where you stopped" : "98 questions · 2 h 14 min",
      done: false,
      underway: next.underway,
      to: next.underway ? "/test" : "/practice#test",
    };
  } else {
    const { section, moduleNumber, build } = next;
    const url = moduleRunUrl(section, "timed", moduleNumber, build);
    const least = view.week[section] < view.week[section === "rw" ? "math" : "rw"];
    nextTestItem = {
      key: "module",
      title: getBankInfo(section, moduleNumber, build).title,
      note: least ? `Practiced least this week · ${SECTION_SIZES[section]}` : `${SECTION_SIZES[section]} · ${SECTION_TIMES[section]}`,
      done: false,
      underway: activeRun !== null && runUrl(activeRun) === url,
      onStart: () => start(url),
    };
  }

  // A full test is taken in one go, so it comes first, unless the strip above already offers its open module
  const goOn = view.current && !activeRun?.build?.startsWith("pt-");
  const items: PlanItem[] = [
    ...(goOn ? [{ ...nextTestItem, key: "underway" }] : []),
    {
      key: "daily",
      title: "Daily question",
      note: view.daily
        ? view.daily.correct
          ? "Done. You got it right"
          : "Done. It comes back tomorrow"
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
    ...(view.testToday
      ? [{
          key: "module",
          title: view.testToday.title,
          note: `Done today · ${view.testToday.score === null ? "" : "about "}${testResult(view.testToday)}`,
          done: true,
          to: view.testToday.url,
        }]
      : goOn
        ? []
        : [nextTestItem]),
  ];

  const { last } = view;

  return (
    <>
      <div className="a-page">
        <header>
          <p className="a-sub">{view.now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="a-h1">{greetingFor(view.now)}</h1>
          <TestDateCard
            runs={runs}
            testDate={testDate}
            onTestDate={(iso) => {
              setTestDate(iso);
              setOver(false);
            }}
            open={dateOpen}
            onOpen={setDateOpen}
            chipRef={chipRef}
          />
        </header>
        {resumeBanner}
        {moment && testDate ? (
          <SatDay
            moment={moment}
            testDate={testDate}
            reviews={{ left: ids.length, done }}
            dailyDone={Boolean(view.daily)}
            practiced={view.streak.longest > 0}
            finished={finished}
            onFinish={() => {
              saveSatDays(testDate, { over: true });
              setFinished(true);
            }}
            onNewDate={() => {
              setDateOpen(true);
              chipRef.current?.focus();
            }}
            onGoOn={() => {
              saveSatDays(testDate, { over: true });
              setOver(true);
            }}
          />
        ) : (
          <>
            <TodayPlan items={items} />
            <KeepGoingCard answers={view.answers} />
          </>
        )}
        {/* Nothing on a rest day asks for a question */}
        {(!moment || (!finished && (moment !== "test" || view.streak.current > 0))) && (
          <StreakCard log={view.log} today={view.today} current={view.streak.current} longest={view.streak.longest} testDate={testDate} />
        )}
        {!moment && (
          <>
            {Object.values(view.log).reduce((sum, count) => sum + count, 0) >= WORTH_KEEPING && <SyncNudge keep="your progress" />}
            <WeakTopicsCard stats={view.stats} />
            <section className="a-card" aria-labelledby="last-run">
              <h2 id="last-run" className="a-h2">
                Last test
              </h2>
              <ul className="a-list">
                <li>
                  {last ? (
                    <Row
                      title={last.title}
                      note={new Date(last.atEpochMs).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      side={testResult(last)}
                      to={last.url}
                    />
                  ) : (
                    <Row title="Choose a module" note="No tests yet. A full module takes about 35 minutes." to="/practice#modules" />
                  )}
                </li>
              </ul>
            </section>
          </>
        )}
      </div>
      {dialogs}
    </>
  );
}
