import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { toIsoDay } from "../progress/dates";
import { learnedMistakes, loadMistakes, removeMistake, restoreMistake, type MistakeEntry } from "../progress/mistakes";
import { Liquid } from "../components/app/Liquid";
import { DIFFICULTY } from "../components/practice/PracticePlayer";
import { snippet } from "../components/practice/snippet";
import { usePageMeta } from "../components/app/usePageMeta";

function dayLabel(day: string, weekday?: "short"): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday, month: "short", day: "numeric" });
}

function dueLabel(dueOn: string, today: string): string {
  return dueOn <= today ? "Due today" : `Due ${dayLabel(dueOn, "short")}`;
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
    return { today, rows, byDomain: [...byDomain], learned: learnedMistakes().flatMap(({ question, learnedOn }) => {
      const full = findQuestion(question.id);
      return full ? [{ question: full, learnedOn }] : [];
    }) };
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
          <p className="a-lede">A miss comes back the same day, 3 days later, then 7 days after that. Get it right all three times and it's learned.</p>
        </div>
      </div>

      <div className={view.learned.length > 0 ? "a-score" : undefined}>
        <section className="a-panel a-next" aria-label="Due today">
          <div>
            <p className="a-panel-title a-num">{due.length} due today</p>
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
        {view.learned.length > 0 && (
          <section className="a-panel a-score-part" aria-label="Learned">
            <Liquid level={view.learned.length / (view.learned.length + live.length)} />
            <p className="r-score-num">{view.learned.length}</p>
            <p>{live.length > 0 ? `learned, ${live.length} still coming back` : "learned, none left to review"}</p>
          </section>
        )}
      </div>

      {view.learned.length > 0 && (
        <details className="a-learned-list">
          <summary>
            See what you learned
            <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
          </summary>
          <ul>
            {view.learned.map(({ question, learnedOn }) => (
              <li key={question.id} className="a-mistake">
                <p>{snippet(question)}</p>
                <p className="a-sub">
                  {question.domain} · Learned {dayLabel(learnedOn)}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}

      {view.rows.length === 0 ? (
        <section className="a-card">
          <p className="a-empty">
            Your queue is empty. Questions you miss in a module or the daily question land here.
          </p>
          <Link to="/practice" className="a-link">
            Choose a module <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <div>
          {view.byDomain.map(([domain, rows]) => (
            <section
              key={domain}
              className="a-card"
              aria-label={domain}
            >
              <div className="a-card-head">
                <h2 className="a-h2">{domain}</h2>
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
                            <span className="a-sub">{DIFFICULTY[question.difficulty]}</span>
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
