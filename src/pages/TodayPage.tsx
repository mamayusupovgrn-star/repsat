import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Liquid } from "../components/app/Liquid";
import { Row } from "../components/app/Row";
import { useRunStarter } from "../components/app/useRunStarter";
import { SyncNudge } from "../components/sync/SyncNudge";
import { TestDateCard } from "../components/home/TestDateCard";
import { TodayPlan } from "../components/today/TodayPlan";
import { SatDay, satLevel } from "../components/today/SatDay";
import { StreakCard } from "../components/today/StreakCard";
import { WeakSkillsCard } from "../components/today/WeakSkillsCard";
import { computeStreak, loadActivity } from "../progress/activity";
import { loadDailyAttempts } from "../progress/daily";
import { toIsoDay } from "../progress/dates";
import { dayPlan, planTotals } from "../progress/day-plan";
import { loadPracticeTests } from "../practice-test/store";
import { loadMistakes, todaysReviews } from "../progress/mistakes";
import { gradeAll } from "../progress/stats";
import { loadDailyAnswers } from "../progress/daily-answers";
import { listTests, testResult } from "../progress/test-list";
import { loadTopicAnswers } from "../progress/topic-answers";
import { loadSatDays, satMoment, saveSatDays } from "../progress/sat-days";
import { greetingName } from "../progress/name";
import { greetingFor } from "../progress/today";
import { tomorrowText } from "../progress/tomorrow";
import { useSync } from "../sync/useSync";
import { loadTestDate } from "../storage/storage-service";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

/** Questions answered before losing them would hurt */
const WORTH_KEEPING = 10;

export function TodayPage() {
  usePageMeta(...PAGES["/app"]);
  const { runs, start, resumeBanner, dialogs } = useRunStarter();
  const [testDate, setTestDate] = useState(loadTestDate);
  const who = greetingName(useSync().name);
  const [dateOpen, setDateOpen] = useState(false);
  const navigate = useNavigate();
  // The number of due mistakes in the bar changes with the days around the SAT, and the bar is drawn outside this page
  const redrawBar = () => navigate("/app", { replace: true, preventScrollReset: true });
  const chipRef = useRef<HTMLButtonElement>(null);
  const [over, setOver] = useState(() => loadSatDays(testDate).over);
  const [finished, setFinished] = useState(false);
  const [view] = useState(() => {
    const now = new Date();
    const today = toIsoDay(now);
    const queue = loadMistakes();
    const log = loadActivity();
    return {
      now,
      today,
      daily: loadDailyAttempts()[today],
      queue,
      log,
      streak: computeStreak(log, today),
      graded: gradeAll(runs, loadTopicAnswers(), loadDailyAnswers()),
      last: listTests(runs, loadPracticeTests()).at(0),
    };
  });

  const moment = over ? null : satMoment(testDate, view.today);
  // Read again when the date changes: the days around the SAT ask for fewer reviews
  const plan = dayPlan(runs, view.now);
  const { ids, done } = todaysReviews(view.queue, view.today);
  const { last } = view;
  const reviews = { left: ids.length, done };
  const totals = planTotals(plan.steps);
  // The liquid at the foot of the page rises question by question, word by word
  const level = moment ? satLevel({ moment, reviews, dailyDone: Boolean(view.daily), finished }) : totals.done / totals.total;

  const dayDone = !moment && totals.done === totals.total;

  return (
    <>
      <div className="a-page a-today">
        <div className="a-scene">
          <header>
            <p className="a-sub">{view.now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
            <h1 className="a-h1">
              {greetingFor(view.now)}
              {who && `, ${who}`}
            </h1>
            <TestDateCard
              runs={runs}
              testDate={testDate}
              onTestDate={(iso) => {
                setTestDate(iso);
                setOver(false);
                redrawBar();
              }}
              open={dateOpen}
              onOpen={setDateOpen}
              chipRef={chipRef}
            />
          </header>
          {resumeBanner}
          <div className="a-today-cols">
            <div>
              {moment && testDate ? (
                <SatDay
                  moment={moment}
                  testDate={testDate}
                  now={view.now}
                  reviews={reviews}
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
                    redrawBar();
                  }}
                />
              ) : (
                <>
                  <TodayPlan steps={plan.steps} onRun={start} />
                  {plan.more && (
                    <p className="a-more">
                      Time for more?{" "}
                      {plan.more.run ? (
                        <button type="button" onClick={() => start(plan.more!.run!)}>
                          {plan.more.title}
                        </button>
                      ) : (
                        <Link to={plan.more.to!}>A full practice test</Link>
                      )}
                      , {plan.more.time}
                    </p>
                  )}
                  {runs.length === 0 && (
                    <p className="a-more">
                      New to the test? Take the{" "}
                      <button type="button" onClick={() => start("/run/intro")}>
                        intro tour
                      </button>
                      , 3 to 5 minutes.
                    </p>
                  )}
                </>
              )}
              {!moment && !dayDone && (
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
              )}
            </div>
            <div>
              {/* Nothing on a rest day asks for a question */}
              {(!moment || (!finished && (moment !== "test" || view.streak.current > 0))) && (
                <StreakCard log={view.log} today={view.today} current={view.streak.current} longest={view.streak.longest} dayOffLeft={view.streak.dayOffLeft} testDate={testDate} />
              )}
              {!moment && (
                <>
                  <WeakSkillsCard graded={view.graded} />
                  {Object.values(view.log).reduce((sum, count) => sum + count, 0) >= WORTH_KEEPING && <SyncNudge keep="your progress" />}
                </>
              )}
            </div>
          </div>
        </div>
        <div className="a-scene a-foot" data-done={dayDone || undefined}>
          <Liquid level={dayDone ? 0.8 : 0.3 + level * 0.45} />
          {dayDone && (
            <section className="a-tomorrow" aria-labelledby="tomorrow">
              <h2 id="tomorrow" className="a-section-title">
                Tomorrow
              </h2>
              <p>{tomorrowText(view.now)}</p>
            </section>
          )}
        </div>
      </div>
      {dialogs}
    </>
  );
}
