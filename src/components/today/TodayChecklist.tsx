import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import type { ReactNode } from "react";

export interface ChecklistItem {
  key: string;
  title: string;
  note: string;
  done: boolean;
  /** A link target, or a click handler for runs that may need the replace dialog */
  to?: string;
  onStart?: () => void;
  subject?: "rw" | "math";
}

function Row({ item, children }: { item: ChecklistItem; children: ReactNode }) {
  if (item.to) {
    return (
      <Link to={item.to} className="a-task" data-done={item.done}>
        {children}
      </Link>
    );
  }
  if (item.onStart) {
    return (
      <button type="button" onClick={item.onStart} className="a-task" data-done={item.done}>
        {children}
      </button>
    );
  }
  return (
    <div className="a-task" data-done={item.done}>
      {children}
    </div>
  );
}

/** Today's three things: daily question, mistakes due, a module */
export function TodayChecklist({ items }: { items: ChecklistItem[] }) {
  const doneCount = items.filter((item) => item.done).length;

  return (
    <section className="a-card a-rise" aria-labelledby="today-plan" style={{ "--i": 1 } as React.CSSProperties}>
      <div className="a-card-head">
        <h2 id="today-plan" className="a-h2">
          Today's plan
        </h2>
        <span className="a-chip a-num">
          {doneCount} of {items.length} done
        </span>
      </div>
      <div className="a-progress" aria-hidden="true">
        <span style={{ "--pct": `${(doneCount / items.length) * 100}%` } as React.CSSProperties} />
      </div>
      <ul className="a-tasks">
        {items.map((item) => (
          <li key={item.key}>
            <Row item={item}>
              <span className="a-tick" aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span className="a-task-text">
                <span className="a-task-title">
                  {item.subject && <span className="a-dot" data-subject={item.subject} />}
                  {item.title}
                </span>
                <span className="a-task-note">{item.note}</span>
              </span>
              {(item.to || item.onStart) && <ArrowRight size={18} strokeWidth={2} aria-hidden="true" className="a-task-go" />}
              {item.done && <span className="sr-only">(done)</span>}
            </Row>
          </li>
        ))}
      </ul>
    </section>
  );
}
