import { Navigate, useNavigate, useParams } from "react-router";
import { PracticePlayer } from "../components/practice/PracticePlayer";
import { findPoolTopic } from "../data/pool";
import { textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { addMistakes } from "../progress/mistakes";
import { usePageMeta } from "../components/app/usePageMeta";

export function TopicPracticePage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const topic = findPoolTopic(slug);
  usePageMeta(topic ? `${topic.skill} practice` : null, `${topic ? topic.skill : "Topic"} practice for the digital SAT: ${topic?.questions.length ?? 30} original questions, easy to hard, with an explanation for every answer.`);
  if (!topic) return <Navigate to="/practice" replace />;

  return (
    <PracticePlayer
      title={topic.skill}
      questions={textOf(topic.questions)}
      finishLabel="See results"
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
