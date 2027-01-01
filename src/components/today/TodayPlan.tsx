import { Link } from "react-router";
import { Check } from "lucide-react";
import { isDone, planTotals, type PlanStep } from "../../progress/day-plan";

/** A link, or a button for a test that may have to ask first */
function Go({ step, onRun, className, children }: { step: PlanStep; onRun: (url: string) => void; className: string; children: React.ReactNode }) {
  const { to, run } = step;
  if (to) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={className} onClick={() => run && onRun(run)}>
      {children}
    </button>
  );
}

/** All of today: its parts in order, and one button that goes on with the next */
export function TodayPlan({ steps, onRun }: { steps: PlanStep[]; onRun: (url: string) => void }) {
  const next = steps.find((step) => !isDone(step));
  const { done, total } = planTotals(steps);

  return (
    <section className="a-next a-day" aria-labelledby="next-title">
      <div>
        <p className="a-sub a-num">{`${done} of ${total} done`}</p>
        <h2 id="next-title" className="a-panel-title">
          {next ? "Today's practice" : "Done for today"}
        </h2>
        <ol className="a-steps">
          {steps.map((step, i) => (
            <li key={`${step.key} ${step.title}`} data-done={isDone(step)} aria-current={step === next ? "step" : undefined}>
              <Go step={step} onRun={onRun} className="a-step">
                <span className="a-step-mark a-num" aria-hidden="true">
                  {isDone(step) ? <Check className="a-draw" size={13} strokeWidth={3} /> : i + 1}
                </span>
                <span className="a-step-name">
                  {step.title}
                  {isDone(step) && <span className="sr-only"> (done)</span>}
                </span>
                <span className="a-step-side a-num">{step.side}</span>
              </Go>
            </li>
          ))}
        </ol>
      </div>
      {next ? (
        <Go step={next} onRun={onRun} className="a-btn a-btn-primary">
          {(next.key === "test" ? next.underway : done > 0) ? "Continue" : "Start"} <span className="sr-only">{next.title}</span>
        </Go>
      ) : (
        <Link to="/practice" className="a-btn a-btn-primary">
          Choose a skill
        </Link>
      )}
    </section>
  );
}
