import { Navigate, useNavigate, useParams } from "react-router";
import { PracticePlayer } from "../components/practice/PracticePlayer";
import { findPoolTopic } from "../data/pool";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { addMistakes } from "../progress/mistakes";

export function TopicPracticePage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const topic = findPoolTopic(slug);
  if (!topic) return <Navigate to="/practice" replace />;

  return (
    <PracticePlayer
      title={topic.skill}
      questions={topic.questions}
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
