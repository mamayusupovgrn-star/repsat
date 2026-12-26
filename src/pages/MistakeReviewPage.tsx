import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { PlayerFrame, PracticePlayer } from "../components/practice/PracticePlayer";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { answerMistake, dueMistakeIds, learnedMistakes, loadMistakes, todaysReviews } from "../progress/mistakes";
import { usePageMeta } from "../components/app/usePageMeta";

/**
 * /mistakes/review            everything due (moves steps)
 *   ?today=1                  only today's share of it
 *   ?section=rw|math          only that section's due questions
 *   ?early=1                  the whole queue, soonest first, practice only
 *   ?id=<question id>         one queued question, practice only
 */
export function MistakeReviewPage() {
  usePageMeta("Review mistakes");
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // A snapshot: questions answered during the review must not drop out of the list mid-session
  const [session] = useState(() => {
    const today = toIsoDay(new Date());
    const queue = loadMistakes();
    const id = params.get("id");
    const section = params.get("section");
    const practiceOnly = id !== null || params.get("early") === "1";
    const share = params.get("today") === "1" ? todaysReviews(queue, today) : null;
    const ids = id !== null
      ? (queue[id] ? [id] : [])
      : practiceOnly
        ? Object.keys(queue).sort((a, b) => queue[a].dueOn.localeCompare(queue[b].dueOn))
        : (share?.ids ?? dueMistakeIds(queue, today));
    const questions = ids
      .map(findQuestion)
      .filter((question): question is Question => question !== undefined)
      .filter((question) => !section || question.section === section);
    return { today, questions, practiceOnly, waiting: share?.waiting ?? 0 };
  });
  const exit = () => navigate("/mistakes");
  const title = session.practiceOnly ? "Mistakes practice" : "Mistakes review";

  if (session.questions.length === 0) {
    return (
      <PlayerFrame title={title} onExit={exit}>
        <section className="a-summary" aria-labelledby="review-empty">
          <h1 id="review-empty" className="a-h1">
            {session.waiting > 0 ? "Done for today. Nice work." : "Nothing due. Nice work."}
          </h1>
          <p className="a-lede">
            {session.waiting > 0
              ? `${session.waiting} more can wait until tomorrow.`
              : "Missed questions come back the same day, 3 days later, then 7 days after that."}
          </p>
          <Link to="/mistakes" className="a-btn a-btn-primary">
            Back to Mistakes
          </Link>
        </section>
      </PlayerFrame>
    );
  }

  return (
    <PracticePlayer
      title={title}
      questions={session.questions}
      finishLabel={session.practiceOnly ? "Finish practice" : "Finish review"}
      onExit={exit}
      onResult={(question, _answer, correct) => {
        recordActivity(session.today, 1);
        if (session.practiceOnly) return "Practice only. Its review schedule stays the same.";
        const outcome = answerMistake(question.id, correct, session.today);
        if (outcome === "mastered") return { note: "Learned", learned: learnedMistakes().length };
        if (outcome === "reset") return "Back to step 1. It returns tomorrow.";
        const box = loadMistakes()[question.id]?.box;
        return `Moved to step ${box} of 3. Next review in ${box === 2 ? 3 : 7} days.`;
      }}
    />
  );
}
