import { Link } from "react-router";
import { Check } from "lucide-react";
import { Row } from "../app/Row";

export interface PlanItem {
  key: string;
  title: string;
  note: string;
  done: boolean;
  /** A link target, or a click handler for runs that may need the replace dialog */
  to?: string;
  onStart?: () => void;
}

/** Today's three things: the next one to do on its own, the rest as a short list */
export function TodayPlan({ items }: { items: PlanItem[] }) {
  const next = items.find((item) => !item.done);
  const rest = items.filter((item) => item !== next);
  const go = next && (
    <>
      Start <span className="sr-only">{next.title}</span>
    </>
  );

  return (
    <>
      <section className="a-panel a-next" aria-labelledby="next-title">
        <div>
          <p className="a-sub">{next ? "Up next" : "Today's plan"}</p>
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
                    <Check size={13} strokeWidth={3} />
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
