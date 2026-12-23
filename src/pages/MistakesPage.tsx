import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { toIsoDay } from "../progress/dates";
import { loadMistakes, removeMistake, restoreMistake, type MistakeEntry } from "../progress/mistakes";
import { DIFFICULTY, snippet } from "../components/practice/PracticePlayer";
import { usePageMeta } from "../components/app/usePageMeta";

function dueLabel(dueOn: string, today: string): string {
  if (dueOn <= today) return "Due today";
  const [y, m, d] = dueOn.split("-").map(Number);
  return `Due ${new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`;
}

const SECTIONS = [
  { id: "rw", label: "R&W" },
  { id: "math", label: "Math" },
] as const;

interface Row {
  id: string;
  question: Question;
  entry: MistakeEntry;
}

export function MistakesPage() {
  usePageMeta("Mistakes");
  const [view] = useState(() => {
    const today = toIsoDay(new Date());
    const rows: Row[] = Object.entries(loadMistakes())
      .map(([id, entry]) => ({ id, entry, question: findQuestion(id) }))
      .filter((row): row is Row => row.question !== undefined)
      .sort((a, b) => a.entry.dueOn.localeCompare(b.entry.dueOn));
    const byDomain = new Map<string, Row[]>();
    for (const row of rows) byDomain.set(row.question.domain, [...(byDomain.get(row.question.domain) ?? []), row]);
    return { today, rows, byDomain: [...byDomain] };
  });
  // Removed rows stay on screen with an Undo until the page is left
  const [removed, setRemoved] = useState<Record<string, MistakeEntry>>({});

  const live = view.rows.filter((row) => !removed[row.id]);
  const due = live.filter((row) => row.entry.dueOn <= view.today);
  const next = live.find((row) => row.entry.dueOn > view.today)?.entry.dueOn;
  const dueIn = (section: string) => due.filter((row) => row.question.section === section).length;

  const remove = (id: string) => {
    const entry = removeMistake(id);
    if (entry) setRemoved((prev) => ({ ...prev, [id]: entry }));
  };
  const undo = (id: string) => {
    restoreMistake(id, removed[id]);
    setRemoved(({ [id]: _, ...rest }) => rest);
  };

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
          <p className="a-big a-num">{due.length} due today</p>
          <p className="a-sub a-num">
            {live.length} in your queue
            {due.length === 0 && next && ` · next review ${dueLabel(next, view.today).replace("Due ", "")}`}
          </p>
          {due.length === 0 && live.length > 0 && (
            <p className="a-sub">Practicing early doesn't change when a question comes back.</p>
          )}
        </div>
        <div className="a-due-actions">
          {due.length > 0 ? (
            SECTIONS.filter((s) => dueIn(s.id) > 0).map((s) => (
              <Link key={s.id} to={`/mistakes/review?section=${s.id}`} className="a-btn a-btn-primary">
                Review {s.label} ({dueIn(s.id)})
              </Link>
            ))
          ) : live.length > 0 ? (
            <Link to="/mistakes/review?early=1" className="a-btn a-btn-ghost">
              Practice early
            </Link>
          ) : (
            <span className="a-btn a-btn-primary" aria-disabled="true">
              Start review
            </span>
          )}
        </div>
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
                <span className="a-sub a-num">{rows.filter((row) => !removed[row.id]).length}</span>
              </div>
              <ul className="a-mistakes">
                {rows.map(({ id, question, entry }) => {
                  const text = snippet(question);
                  return (
                    <li key={id} className="a-mistake" data-removed={Boolean(removed[id])}>
                      {removed[id] ? (
                        <p className="a-mistake-meta a-mistake-removed">
                          <span className="a-sub">Removed</span>
                          <button type="button" className="a-mistake-action" aria-label={`Undo remove: ${text}`} onClick={() => undo(id)}>
                            Undo
                          </button>
                        </p>
                      ) : (
                        <>
                          <Link to={`/mistakes/review?id=${encodeURIComponent(id)}`} className="a-mistake-text" aria-label={`Practice this question: ${text}`}>
                            {text}
                          </Link>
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
                            <button type="button" className="a-mistake-action" aria-label={`Remove from mistakes: ${text}`} onClick={() => remove(id)}>
                              Remove
                            </button>
                          </p>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
