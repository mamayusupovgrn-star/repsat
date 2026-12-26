import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { PracticePlayer } from "../components/practice/PracticePlayer";
import { findPoolTopic } from "../data/pool";
import { textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { addMistakes } from "../progress/mistakes";
import { forgetTopicAnswers, loadTopicAnswers, saveTopicAnswers } from "../progress/topic-answers";
import { usePageMeta } from "../components/app/usePageMeta";

export function TopicPracticePage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const topic = findPoolTopic(slug);
  // A new round is a new player, without the answers of the last one
  const [round, setRound] = useState(0);
  usePageMeta(topic ? `${topic.skill} practice` : null, `${topic ? topic.skill : "Topic"} practice for the digital SAT: ${topic?.questions.length ?? 30} original questions, easy to hard, with an explanation for every answer.`);
  if (!topic) return <Navigate to="/practice" replace />;

  return (
    <PracticePlayer
      key={`${slug} ${round}`}
      title={topic.skill}
      questions={textOf(topic.questions)}
      finishLabel="See results"
      memory={{
        load: loadTopicAnswers,
        save: saveTopicAnswers,
        startOver: () => {
          forgetTopicAnswers(topic.questions.map(({ id }) => id));
          setRound(round + 1);
        },
      }}
      onExit={() => navigate("/practice")}
      onResult={(question, _answer, correct) => {
        const today = toIsoDay(new Date());
        recordActivity(today, 1);
        if (!correct) {
          addMistakes([question.id], today);
          return "Added to your mistakes for another try.";
        }
      }}
    />
  );
}
