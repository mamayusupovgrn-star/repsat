import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Feedback, PlayerFrame, PracticePlayer } from "../components/practice/PracticePlayer";
import { findQuestion, textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { loadDailyAttempts, pickDailyQuestion, saveDailyAttempt } from "../progress/daily";
import { addDays, toIsoDay } from "../progress/dates";
import { partAfter } from "../progress/day-plan";
import { addMistakes, isPiledUp, loadMistakes } from "../progress/mistakes";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

export function DailyPage() {
  usePageMeta(...PAGES["/daily"]);
  const navigate = useNavigate();
  // Read once: answering today's question must not swap the screen mid-flow
  const [day] = useState(() => {
    const today = toIsoDay(new Date());
    return { today, question: textOf([pickDailyQuestion(today)])[0], attempt: loadDailyAttempts()[today] };
  });
  const [after] = useState(() => partAfter("daily"));
  const exit = () => navigate("/app");

  if (day.attempt) {
    const answered = findQuestion(day.attempt.questionId) ?? day.question;
    return (
      <PlayerFrame title="Daily question" onExit={exit}>
        <section className="a-summary" aria-labelledby="daily-done">
          <h1 id="daily-done" className="a-h1">
            You answered today's question
          </h1>
          <p className="a-lede">Come back tomorrow for a new question</p>
          <Feedback question={answered} answer={day.attempt.answer} correct={day.attempt.correct} />
          <Link to="/app" className="a-btn a-btn-primary">
            Back to Today
          </Link>
        </section>
      </PlayerFrame>
    );
  }

  return (
    <PracticePlayer
      title="Daily question"
      questions={[day.question]}
      finishLabel={after.short}
      after={{ label: after.label, go: () => navigate(after.to) }}
      onExit={exit}
      onResult={(question, answer, correct) => {
        saveDailyAttempt(day.today, { questionId: question.id, answer, correct });
        recordActivity(day.today, 1);
        if (!correct) {
          addMistakes([question.id], day.today, addDays(day.today, 1));
          return `Added to your mistakes. It comes back ${isPiledUp(loadMistakes(), day.today) ? "later" : "tomorrow"} for another try. Your streak still counts.`;
        }
        return "Today counts toward your streak.";
      }}
    />
  );
}
