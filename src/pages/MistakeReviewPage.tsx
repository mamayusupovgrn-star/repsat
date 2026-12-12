import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { PlayerFrame, PracticePlayer } from "../components/practice/PracticePlayer";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { answerMistake, dueMistakeIds, loadMistakes } from "../progress/mistakes";

export function MistakeReviewPage() {
  const navigate = useNavigate();
  // A snapshot: questions answered during the review must not drop out of the list mid-session
  const [session] = useState(() => {
    const today = toIsoDay(new Date());
    const questions = dueMistakeIds(loadMistakes(), today)
      .map(findQuestion)
      .filter((question): question is Question => question !== undefined);
    return { today, questions };
  });
  const exit = () => navigate("/mistakes");

  if (session.questions.length === 0) {
    return (
      <PlayerFrame title="Mistakes review" onExit={exit}>
        <section className="a-card a-summary a-rise" aria-labelledby="review-empty">
          <h1 id="review-empty" className="a-h1">
            Nothing due. Nice work.
          </h1>
          <p className="a-lede">Missed questions come back after 1, 3 and 7 days.</p>
          <Link to="/mistakes" className="a-btn a-btn-primary">
            Back to Mistakes
          </Link>
        </section>
      </PlayerFrame>
    );
  }

  return (
    <PracticePlayer
      title="Mistakes review"
      questions={session.questions}
      finishLabel="Finish review"
      onExit={exit}
      onResult={(question, _answer, correct) => {
        const outcome = answerMistake(question.id, correct, session.today);
        recordActivity(session.today, 1);
        if (outcome === "mastered") return "Mastered. It leaves your queue.";
        if (outcome === "reset") return "Back to step 1. It returns tomorrow.";
        const box = loadMistakes()[question.id]?.box;
        return `Moved to step ${box} of 3. Next review in ${box === 2 ? 3 : 7} days.`;
      }}
    />
  );
}
