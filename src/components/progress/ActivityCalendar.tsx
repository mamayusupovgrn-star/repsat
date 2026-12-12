import { buildActivityWeeks, type ActivityLog } from "../../progress/activity";

/** 0 none, then 1–9, 10–24, 25–49 and 50+ questions in a day */
function levelFor(count: number): number {
  if (count === 0) return 0;
  if (count < 10) return 1;
  if (count < 25) return 2;
  if (count < 50) return 3;
  return 4;
}

export function ActivityCalendar({ log, today, streak }: { log: ActivityLog; today: string; streak: { current: number; longest: number } }) {
  const weeks = buildActivityWeeks(log, today, 12);
  const total = weeks.flat().reduce((sum, cell) => sum + cell.count, 0);

  return (
    <section className="a-card a-rise" aria-labelledby="activity-title" style={{ "--i": 2 } as React.CSSProperties}>
      <div className="a-card-head">
        <h2 id="activity-title" className="a-h2">
          Last 12 weeks
        </h2>
        <span className="a-sub a-num">
          {total} questions · streak {streak.current} · best {streak.longest}
        </span>
      </div>
      <div className="a-cal" role="img" aria-label={`${total} questions answered in the last 12 weeks`}>
        <div className="a-cal-days" aria-hidden="true">
          <span>Mon</span>
          <span />
          <span>Wed</span>
          <span />
          <span>Fri</span>
          <span />
          <span />
        </div>
        {weeks.map((week) => (
          <div key={week[0].day} className="a-cal-week">
            {week.map((cell) => (
              <span
                key={cell.day}
                className="a-cal-cell"
                data-level={levelFor(cell.count)}
                data-future={cell.future || undefined}
                data-today={cell.day === today || undefined}
                title={cell.future ? undefined : `${cell.day}: ${cell.count} questions`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="a-cal-legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="a-cal-cell" data-level={level} />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
