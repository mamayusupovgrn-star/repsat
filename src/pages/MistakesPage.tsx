import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { toIsoDay } from "../progress/dates";
import { dueMistakeIds, loadMistakes, type MistakeEntry } from "../progress/mistakes";

const DIFFICULTY = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

function snippet(question: Question): string {
  const text = (question.passage ?? question.prompt).replace(/[$*_]/g, "").replace(/\s+/g, " ").trim();
  return text.length > 90 ? `${text.slice(0, 90).trimEnd()}…` : text;
}

function dueLabel(dueOn: string, today: string): string {
  if (dueOn <= today) return "Due today";
  const [y, m, d] = dueOn.split("-").map(Number);
  return `Due ${new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`;
}

interface Row {
  id: string;
  question: Question;
  entry: MistakeEntry;
}

export function MistakesPage() {
  const [view] = useState(() => {
    const today = toIsoDay(new Date());
    const queue = loadMistakes();
    const rows: Row[] = Object.entries(queue)
      .map(([id, entry]) => ({ id, entry, question: findQuestion(id) }))
      .filter((row): row is Row => row.question !== undefined)
      .sort((a, b) => a.entry.dueOn.localeCompare(b.entry.dueOn));
    const byDomain = new Map<string, Row[]>();
    for (const row of rows) byDomain.set(row.question.domain, [...(byDomain.get(row.question.domain) ?? []), row]);
    const due = dueMistakeIds(queue, today).filter((id) => findQuestion(id)).length;
    return { today, rows, byDomain: [...byDomain], due, next: rows.find((row) => row.entry.dueOn > today)?.entry.dueOn };
  });

  return (
    <div className="a-page">
      <div className="a-page-head">
        <div>
          <h1 className="a-h1">Mistakes</h1>
          <p className="a-lede">Questions you missed come back after 1, 3 and 7 days, until you get one right three times.</p>
        </div>
      </div>

      <section className="a-card a-due a-rise" aria-label="Due today">
        <div>
          <p className="a-big a-num">{view.due} due today</p>
          <p className="a-sub a-num">
            {view.rows.length} in your queue
            {view.due === 0 && view.next && ` · next review ${dueLabel(view.next, view.today).replace("Due ", "")}`}
          </p>
        </div>
        {view.due > 0 ? (
          <Link to="/mistakes/review" className="a-btn a-btn-primary">
            Start review
          </Link>
        ) : (
          <span className="a-btn a-btn-primary" aria-disabled="true">
            Start review
          </span>
        )}
      </section>

      {view.rows.length === 0 ? (
        <section className="a-card a-rise" style={{ "--i": 1 } as React.CSSProperties}>
          <p className="a-empty">
            Your queue is empty. Questions you miss in a module or the daily question land here.
          </p>
          <Link to="/practice" className="a-link">
            Choose a module <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <div className="a-stack">
          {view.byDomain.map(([domain, rows], i) => (
            <section
              key={domain}
              className="a-card a-rise"
              aria-label={domain}
              style={{ "--i": i + 1 } as React.CSSProperties}
            >
              <div className="a-card-head">
                <h2 className="a-h2 a-with-dot">
                  <span className="a-dot" data-subject={rows[0].question.section} />
                  {domain}
                </h2>
                <span className="a-sub a-num">{rows.length}</span>
              </div>
              <ul className="a-mistakes">
                {rows.map(({ id, question, entry }) => (
                  <li key={id} className="a-mistake">
                    <p className="a-mistake-text">{snippet(question)}</p>
                    <p className="a-mistake-meta">
                      <span className="a-chip">{DIFFICULTY[question.difficulty]}</span>
                      <span className="a-steps" aria-label={`Step ${entry.box} of 3`}>
                        {[1, 2, 3].map((step) => (
                          <span key={step} data-on={step <= entry.box} />
                        ))}
                      </span>
                      <span className="a-sub">Step {entry.box} of 3</span>
                      <span className="a-sub" data-due={entry.dueOn <= view.today}>
                        {dueLabel(entry.dueOn, view.today)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
