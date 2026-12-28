import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { PlayerFrame, PracticePlayer } from "../components/practice/PracticePlayer";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { partAfter } from "../progress/day-plan";
import { loadMistakes, openReview, PRACTICE_ONLY, reviewIds, todaysReviews } from "../progress/mistakes";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

/**
 * /mistakes/review            everything due, or the active ones of a pile (moves steps)
 *   ?today=1                  only today's share of it
 *   ?section=rw|math          only that section's part of them
 *   ?early=1                  the whole queue, soonest first, practice only
 *   ?id=<id,id>               these queued questions, practice only before their day
 */
export function MistakeReviewPage() {
  usePageMeta(...PAGES["/mistakes/review"]);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [review] = useState(openReview);
  // A snapshot: questions answered during the review must not drop out of the list mid-session
  const [session] = useState(() => {
    const today = toIsoDay(new Date());
    const queue = loadMistakes();
    const wanted = params.get("id")?.split(",").filter((id) => queue[id]);
    const section = params.get("section");
    const practiceOnly = wanted ? wanted.some((id) => queue[id].dueOn > today) : params.get("early") === "1";
    const share = params.get("today") === "1" ? todaysReviews(queue, today) : null;
    const ids = wanted
      ? wanted
      : practiceOnly
        ? Object.keys(queue).sort((a, b) => queue[a].dueOn.localeCompare(queue[b].dueOn))
        : (share?.ids ?? reviewIds(queue, today));
    const questions = ids
      .map(findQuestion)
      .filter((question): question is Question => question !== undefined)
      .filter((question) => !section || question.section === section);
    return { questions, practiceOnly, waiting: share?.waiting ?? 0, after: share && partAfter("mistakes") };
  });
  // Today's share was started on Today, and the next task is there
  const from = params.get("today") === "1" ? { to: "/app", name: "Today" } : { to: "/mistakes", name: "Mistakes" };
  const exit = () => navigate(from.to);
  const { after } = session;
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
              ? "The rest come up in the days after."
              : "Missed questions come back the next day, 3 days later, then 7 days after that."}
          </p>
          <Link to={from.to} className="a-btn a-btn-primary">
            Back to {from.name}
          </Link>
        </section>
      </PlayerFrame>
    );
  }

  return (
    <PracticePlayer
      title={title}
      questions={session.questions}
      finishLabel={after && session.questions.length === 1 ? after.short : session.practiceOnly ? "Finish practice" : "Finish review"}
      onExit={exit}
      after={after ? { label: after.label, go: () => navigate(after.to) } : undefined}
      memory={session.practiceOnly ? undefined : review}
      onResult={(question, _answer, correct) => {
        if (!session.practiceOnly) return review.grade(question.id, correct);
        recordActivity(toIsoDay(new Date()), 1);
        return PRACTICE_ONLY;
      }}
    />
  );
}
