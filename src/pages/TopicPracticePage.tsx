import { useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { PracticePlayer } from "../components/practice/PracticePlayer";
import { findPoolTopic, POOL_TOPICS, type PoolTopic } from "../data/pool";
import { textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { addDays, toIsoDay } from "../progress/dates";
import { addMistakes, fixedMistakeIds, loadMistakes, reviewMistake } from "../progress/mistakes";
import { gradeAnswer, topicLink } from "../progress/stats";
import { forgetTopicAnswers, loadTopicAnswers, saveTopicAnswers } from "../progress/topic-answers";
import { forgetTopicMarks, loadTopicMarks, saveTopicMarks } from "../progress/topic-marks";
import { usePageMeta } from "../components/app/usePageMeta";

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
      onExit={onExit}
      onResult={(question, _answer, correct) => {
        const today = toIsoDay(new Date());
        recordActivity(today, 1);
        // It may have been taken off the mistakes
        if (!loadMistakes()[question.id]) addMistakes([question.id], today);
        return reviewMistake(question.id, correct, today);
      }}
    />
  );
}

/**
 * /practice/topic/<slug>    where the student left off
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
  usePageMeta(topic ? `${topic.skill} practice` : null, `${topic ? topic.skill : "Topic"} practice for the digital SAT: ${topic?.questions.length ?? 30} original questions, easy to hard, with an explanation for every answer.`);
  if (!topic) return <Navigate to="/practice" replace />;

  const view = params.get("view");
  if (view === "fix") return <FixMissed key={slug} topic={topic} onExit={() => navigate("?view=results", { replace: true })} />;

  return (
    <PracticePlayer
      key={`${slug} ${round}`}
      title={topic.skill}
      questions={textOf(topic.questions)}
      finishLabel="See results"
      memory={{
        load: loadTopicAnswers,
        save: saveTopicAnswers,
        loadMarks: loadTopicMarks,
        saveMarks: saveTopicMarks,
        startOver: () => {
          const ids = topic.questions.map(({ id }) => id);
          forgetTopicAnswers(ids);
          forgetTopicMarks(ids);
          navigate("?", { replace: true });
          setRound(round + 1);
        },
        atResults: view === "results",
      }}
      onFix={() => navigate("?view=fix")}
      nextSkill={nextSkillAfter(topic)}
      onExit={() => navigate(topicLink(topic.domain))}
      onResult={(question, _answer, correct) => {
        const today = toIsoDay(new Date());
        recordActivity(today, 1);
        if (!correct) {
          addMistakes([question.id], today, addDays(today, 1));
          return "Added to your mistakes. It comes back tomorrow.";
        }
      }}
    />
  );
}
