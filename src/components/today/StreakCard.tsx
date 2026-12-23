import { addDays } from "../../progress/dates";
import type { ActivityLog } from "../../progress/activity";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/** Days in a row, and this week Monday to Sunday */
export function StreakCard({ log, today, current, longest }: { log: ActivityLog; today: string; current: number; longest: number }) {
  const [y, m, d] = today.split("-").map(Number);
  const monday = addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
  const week = WEEKDAYS.map((label, i) => {
    const day = addDays(monday, i);
    return { label, day, active: (log[day] ?? 0) > 0, isToday: day === today };
  });
  const practicedToday = (log[today] ?? 0) > 0;

  return (
    <section className="a-card a-streak" aria-labelledby="streak-title">
      <div>
        <h2 id="streak-title" className="a-h2 a-num">
          {current === 0 ? "Start a streak" : `${current} ${current === 1 ? "day" : "days"} in a row`}
        </h2>
        <p className="a-sub a-num">
          {current > 0 && !practicedToday
            ? "Answer one question today to keep it going."
            : longest > current
              ? `Your best is ${longest} ${longest === 1 ? "day" : "days"}.`
              : "Any practice counts, even one question."}
        </p>
      </div>
      <ol className="a-week" aria-label="This week">
        {week.map((cell) => (
          <li key={cell.day} data-active={cell.active} data-today={cell.isToday} title={`${cell.day}${cell.active ? ": practiced" : ""}`}>
            <span className="a-week-dot" />
            <span>{cell.label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
