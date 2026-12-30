import { useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { AboutSkill } from "../components/practice/AboutSkill";
import { PracticePlayer } from "../components/practice/PracticePlayer";
import { findPoolTopic, POOL_TOPICS, type PoolTopic } from "../data/pool";
import { textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { addDays, toIsoDay } from "../progress/dates";
import { partAfter, todaysQuestions } from "../progress/day-plan";
import { addMistakes, fixedMistakeIds, missReturns, openReview } from "../progress/mistakes";
import { countFirstTries } from "../progress/question-counts";
import { gradeAnswer, topicLink } from "../progress/stats";
import { forgetTopicAnswers, loadTopicAnswers, saveTopicAnswers } from "../progress/topic-answers";
import { forgetTopicMarks, loadTopicMarks, saveTopicMarks } from "../progress/topic-marks";
import { LoadingMark } from "../components/app/LoadingMark";
import { useInBrowser } from "../components/app/useInBrowser";
import { usePhone } from "../components/app/usePhone";
import { usePageMeta } from "../components/app/usePageMeta";
import { TestTitle } from "../components/exam/TestTitle";
import { PAGES, TOPIC_PAGES } from "../config/pages";

/** The next skill of the section with questions left, first from the same part of the test */
function nextSkillAfter(topic: PoolTopic): PoolTopic | undefined {
  const answers = loadTopicAnswers();
  const at = POOL_TOPICS.indexOf(topic);
  const open = [...POOL_TOPICS.slice(at + 1), ...POOL_TOPICS.slice(0, at)].filter(
    ({ section, questions }) => section === topic.section && questions.some(({ id }) => !answers[id]),
  );
  return open.find(({ domain }) => domain === topic.domain) ?? open[0];
}

/** The missed questions of a skill once more, without their answers. Each one is a review of that mistake. */
function FixMissed({ topic, onExit }: { topic: PoolTopic; onExit: () => void }) {
  const [review] = useState(openReview);
  // A snapshot: a question that is fixed must not drop out of the list mid-session
  const [questions] = useState(() => {
    const answers = loadTopicAnswers();
    const fixed = fixedMistakeIds();
    return textOf(
      topic.questions.filter(({ id }) => answers[id]?.checked && !fixed.has(id) && gradeAnswer(id, answers[id].answer)?.correct === false),
    );
  });
  if (questions.length === 0) return <Navigate to="?view=results" replace />;

  return (
    <PracticePlayer
      title={topic.skill}
      questions={questions}
      finishLabel="Finish review"
      lesson={topic.slug}
      onExit={onExit}
      memory={review}
      onResult={(question, _answer, correct) => review.grade(question.id, correct)}
    />
  );
}

/** Counts a checked answer for the day, and keeps a miss for the next one */
export function countAnswer(question: { id: string }, _answer: string | null, correct: boolean) {
  countFirstTries([{ id: question.id, correct }]);
  const today = toIsoDay(new Date());
  recordActivity(today, 1);
  if (!correct) {
    addMistakes([question.id], today, addDays(today, 1));
    return `Added to your mistakes. It comes back ${missReturns(today)}.`;
  }
}

export const KEPT = { load: loadTopicAnswers, save: saveTopicAnswers, loadMarks: loadTopicMarks, saveMarks: saveTopicMarks };

/** The day's questions of a skill, from where the student left off */
function TodaysPractice({ topic }: { topic: PoolTopic }) {
  const navigate = useNavigate();
  const [{ questions, after }] = useState(() => ({ questions: textOf(todaysQuestions(topic, new Date())), after: partAfter("skill") }));
  if (questions.length === 0) return <Navigate to="?" replace />;

  return (
    <PracticePlayer
      title={topic.skill}
      questions={questions}
      finishLabel={questions.length === 1 ? after.short : "See results"}
      lesson={topic.slug}
      memory={KEPT}
      onExit={() => navigate("/app")}
      after={{ label: after.label, go: () => navigate(after.to) }}
      onResult={countAnswer}
    />
  );
}

/**
 * The page as the build draws it, and as it stands until the app has taken it over: the skill's bar and its own
 * lines. Which question comes next is known only in the student's browser, so the question waits for it.
 */
function Drawn({ topic }: { topic: PoolTopic }) {
  return (
    <div className="app theme-auto a-test">
      <header className="a-test-top">
        <div className="a-test-name">
          <h1>
            <TestTitle title={topic.skill} />
          </h1>
        </div>
      </header>
      <main id="main" className="a-test-main">
        <div className="a-test-body" data-stacked="true">
          <div className="a-test-pane">
            <div className="a-test-wait" role="status">
              <LoadingMark size={48} />
              <span className="sr-only">Loading the question…</span>
            </div>
            <AboutSkill topic={topic} />
          </div>
        </div>
      </main>
      <footer className="a-test-foot" />
    </div>
  );
}

/**
 * /practice/topic/<slug>    where the student left off
 *   ?today=1                today's questions of it
 *   ?view=results           its results, also when questions are left
 *   ?view=fix               the missed questions once more
 */
export function TopicPracticePage() {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const topic = findPoolTopic(slug);
  // A new round is a new player, without the answers of the last one
  const [round, setRound] = useState(0);
  usePageMeta(...(topic ? TOPIC_PAGES[slug] : PAGES["/practice"]));
  const inBrowser = useInBrowser();
  // A phone's top bar has no room for a third button
  const phone = usePhone();
  if (!topic) return <Navigate to="/practice" replace />;
  if (!inBrowser) return <Drawn topic={topic} />;

  const view = params.get("view");
  if (view === "fix") return <FixMissed key={slug} topic={topic} onExit={() => navigate("?view=results", { replace: true })} />;

  if (params.get("today") === "1") return <TodaysPractice key={slug} topic={topic} />;

  return (
    <PracticePlayer
      key={`${slug} ${round}`}
      title={topic.skill}
      questions={textOf(topic.questions)}
      finishLabel="See results"
      lesson={slug}
      below={phone && <AboutSkill topic={topic} />}
      inBar={!phone && <AboutSkill topic={topic} inBar />}
      byLevel
      memory={{
        ...KEPT,
        startOver: () => {
          const ids = topic.questions.map(({ id }) => id);
          forgetTopicAnswers(ids);
          forgetTopicMarks(ids);
          navigate("?", { replace: true });
          setRound(round + 1);
        },
        // The address may still be the old one when the new round begins
        atResults: view === "results" && round === 0,
      }}
      onFix={() => navigate("?view=fix")}
      nextSkill={nextSkillAfter(topic)}
      onExit={() => navigate(topicLink(topic.domain))}
      onResult={countAnswer}
    />
  );
}
