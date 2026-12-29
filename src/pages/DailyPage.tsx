import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Feedback, PlayerFrame, PracticePlayer } from "../components/practice/PracticePlayer";
import { textOf } from "../data/question-store";
import { recordActivity } from "../progress/activity";
import { loadDailyAttempts, saveDailyAttempt } from "../progress/daily";
import { dailyQuestion } from "../progress/daily-question";
import { addDays, toIsoDay } from "../progress/dates";
import { partAfter } from "../progress/day-plan";
import { addMistakes, missReturns } from "../progress/mistakes";
import { countFirstTries } from "../progress/question-counts";
import { usePageMeta } from "../components/app/usePageMeta";
import { useToday } from "../components/app/useToday";
import { PAGES } from "../config/pages";

export function DailyPage() {
  usePageMeta(...PAGES["/daily"]);
  const navigate = useNavigate();
  // Read once: answering today's question must not swap the screen mid-flow
  const [day] = useState(() => {
    const today = toIsoDay(new Date());
    return { today, question: textOf([dailyQuestion(today)])[0], attempt: loadDailyAttempts()[today] };
  });
  const [after] = useState(() => partAfter("daily"));
  const exit = () => navigate("/app");
  // An answered question left open overnight: opening the page again gets the new day's text and draws it (keyed in App)
  const today = useToday();
  const over = day.attempt !== undefined && today !== day.today;
  useEffect(() => {
    if (over) navigate("/daily", { replace: true });
  }, [over, navigate]);

  if (day.attempt) {
    return (
      <PlayerFrame title="Daily question" onExit={exit}>
        <section className="a-summary" aria-labelledby="daily-done">
          <h1 id="daily-done" className="a-h1">
            You answered today's question
          </h1>
          <p className="a-lede">Come back tomorrow for a new question</p>
          <Feedback question={day.question} answer={day.attempt.answer} correct={day.attempt.correct} />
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
        // The day it is answered, which isn't the one it was opened on when it was left open overnight
        const on = toIsoDay(new Date());
        countFirstTries([{ id: question.id, correct }]);
        saveDailyAttempt(on, { questionId: question.id, answer, correct });
        recordActivity(on, 1);
        if (!correct) {
          addMistakes([question.id], on, addDays(on, 1));
          return `Added to your mistakes. It comes back ${missReturns(on)} for another try. Your streak still counts.`;
        }
        return "Today counts toward your streak.";
      }}
    />
  );
}
