import { Link } from "react-router";
import { Check } from "lucide-react";
import { Liquid } from "../app/Liquid";
import { Row } from "../app/Row";

export interface PlanItem {
  key: string;
  title: string;
  note: string;
  done: boolean;
  /** Not a task for today, so it is never up next and doesn't count toward the plan */
  idle?: boolean;
  /** Started before and left unfinished: its button goes on with it */
  underway?: boolean;
  /** A link target, or a click handler for runs that may need the replace dialog */
  to?: string;
  onStart?: () => void;
}

/** Today's things: the next one to do on its own, the rest as a short list. The panel fills up as they get done. */
export function TodayPlan({ items }: { items: PlanItem[] }) {
  const next = items.find((item) => !item.done && !item.idle);
  const tasks = items.filter((item) => !item.idle);
  const done = tasks.filter((item) => item.done).length;
  const rest = items.filter((item) => item !== next);
  const go = next && (
    <>
      {next.underway ? "Continue" : "Start"} <span className="sr-only">{next.title}</span>
    </>
  );

  return (
    <>
      <section className="a-panel a-next" aria-labelledby="next-title">
        <Liquid level={done / tasks.length} />
        <div>
          <p className="a-sub a-num">{`${next ? "Up next" : "Today's plan"} · ${done} of ${tasks.length} done`}</p>
          <h2 id="next-title" className="a-panel-title">
            {next ? next.title : "Done for today"}
          </h2>
          <p className="a-sub">{next ? next.note : "Come back tomorrow, or keep going with a skill."}</p>
        </div>
        {next?.to && (
          <Link to={next.to} className="a-btn a-btn-primary">
            {go}
          </Link>
        )}
        {next?.onStart && (
          <button type="button" className="a-btn a-btn-primary" onClick={next.onStart}>
            {go}
          </button>
        )}
        {!next && (
          <Link to="/practice" className="a-btn a-btn-primary">
            Choose a skill
          </Link>
        )}
      </section>

      <ul className="a-list" aria-label="The rest of today">
        {rest.map((item) => (
          <li key={item.key} data-done={item.done}>
            <Row
              title={
                <>
                  {item.title}
                  {item.done && <span className="sr-only"> (done)</span>}
                </>
              }
              note={item.note}
              to={item.to}
              onClick={item.onStart}
              mark={
                item.done && (
                  <span className="a-tick" aria-hidden="true">
                    <Check className="a-draw" size={13} strokeWidth={3} />
                  </span>
                )
              }
            />
          </li>
        ))}
      </ul>
    </>
  );
}
