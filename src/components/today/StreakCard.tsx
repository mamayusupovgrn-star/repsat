import { Flame } from "lucide-react";
import { addDays } from "../../progress/dates";
import type { ActivityLog } from "../../progress/activity";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** Current and longest streak, and this week Monday to Sunday */
export function StreakCard({ log, today, current, longest }: { log: ActivityLog; today: string; current: number; longest: number }) {
  const [y, m, d] = today.split("-").map(Number);
  const monday = addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
  const week = WEEKDAYS.map((label, i) => {
    const day = addDays(monday, i);
    return { label, day, active: (log[day] ?? 0) > 0, isToday: day === today, future: day > today };
  });

  return (
    <section className="a-card a-rise a-streak" aria-labelledby="streak-title" style={{ "--i": 2 } as React.CSSProperties}>
      <div className="a-card-head">
        <h2 id="streak-title" className="a-h2">
          Streak
        </h2>
        <span className="a-sub a-num">Best {longest} {longest === 1 ? "day" : "days"}</span>
      </div>
      <p className="a-streak-count">
        <Flame size={30} strokeWidth={2} aria-hidden="true" data-on={current > 0} />
        <span className="a-big a-num">{current}</span>
        <span className="a-sub">{current === 1 ? "day in a row" : "days in a row"}</span>
      </p>
      <ol className="a-week" aria-label="This week">
        {week.map((cell) => (
          <li
            key={cell.day}
            data-active={cell.active}
            data-today={cell.isToday}
            data-future={cell.future}
            title={`${cell.day}${cell.active ? ": practiced" : ""}`}
          >
            <span className="a-week-dot" />
            <span className="a-week-label">{cell.label}</span>
          </li>
        ))}
      </ol>
      <p className="a-sub">
        {current > 0 && !week.find((cell) => cell.isToday)?.active
          ? "Answer one question today to keep it going."
          : "Any practice counts: a set, a test, a review or the daily question."}
      </p>
    </section>
  );
}
