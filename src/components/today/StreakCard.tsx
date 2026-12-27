import { addDays } from "../../progress/dates";
import type { ActivityLog } from "../../progress/activity";
import { Liquid } from "../app/Liquid";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Days in a row, and this week Monday to Sunday: a tank a day, full once something was practiced */
export function StreakCard({
  log,
  today,
  current,
  longest,
  testDate = null,
}: {
  log: ActivityLog;
  today: string;
  current: number;
  longest: number;
  /** The day of the SAT, a day of rest */
  testDate?: string | null;
}) {
  const [y, m, d] = today.split("-").map(Number);
  const monday = addDays(today, -((new Date(y, m - 1, d).getDay() + 6) % 7));
  const week = WEEKDAYS.map((name, i) => {
    const day = addDays(monday, i);
    const active = (log[day] ?? 0) > 0;
    const isToday = day === today;
    const state = active ? "practiced" : day === testDate && day <= today ? "test day" : isToday ? "not practiced yet" : day > today ? "still to come" : "not practiced";
    return { day, letter: name[0], active, isToday, said: `${name}, ${isToday ? "today, " : ""}${state}` };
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
            ? today === testDate
              ? "Resting today keeps your streak."
              : "Answer one question today to keep it going."
            : longest > current
              ? `Your best is ${longest} ${longest === 1 ? "day" : "days"}.`
              : "Any practice counts, even one question."}
        </p>
      </div>
      <ol className="a-week" aria-label="This week">
        {week.map((cell) => (
          <li key={cell.day} data-today={cell.isToday}>
            <span className="a-day-tank">{(cell.active || cell.isToday) && <Liquid level={cell.active ? 0.78 : 0} />}</span>
            <span aria-hidden="true">{cell.letter}</span>
            <span className="sr-only">{cell.said}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
