import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown, X } from "lucide-react";
import { findQuestion } from "../data/questions";
import type { Question } from "../data/schemas/question-schema";
import { dayLabel, toIsoDay } from "../progress/dates";
import { DAILY_REVIEWS, dayShare, isPiledUp, learnedMistakes, loadMistakes, missReturns, removeMistake, restoreMistake, reviewIds, setAside, todaysReviews, type MistakeEntry } from "../progress/mistakes";
import { Liquid } from "../components/app/Liquid";
import { DIFFICULTY } from "../components/practice/difficulty";
import { snippet } from "../components/practice/snippet";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

const SECTIONS = [
  { id: "rw", label: "R&W" },
  { id: "math", label: "Math" },
] as const;

/** Shown of a part until the rest are asked for. Today's part starts with the ones Today asks for instead. */
const FIRST = 10;

interface Row {
  id: string;
  question: Question;
  entry: MistakeEntry;
}

export function MistakesPage() {
  usePageMeta(...PAGES["/mistakes"]);
  const [view] = useState(() => {
    const today = toIsoDay(new Date());
    const queue = loadMistakes();
    const { ids: share } = todaysReviews(queue, today);
    const rows: Row[] = Object.entries(queue)
      .map(([id, entry]) => ({ id, entry, question: findQuestion(id) }))
      .filter((row): row is Row => row.question !== undefined)
      .sort((a, b) => a.entry.dueOn.localeCompare(b.entry.dueOn));
    const now = new Set(reviewIds(queue, today));
    // The next ones to come in are asked for already once the active ones are done
    const aside = new Set([...setAside(queue, today)].filter((id) => !now.has(id)));
    const due = rows.filter((row) => now.has(row.id));
    const parts = [
      { title: "Today", rows: [...share.flatMap((id) => due.filter((row) => row.id === id)), ...due.filter((row) => !share.includes(row.id))], first: share.length || FIRST },
      { title: "Coming back", rows: rows.filter((row) => row.entry.dueOn > today && !aside.has(row.id)), first: FIRST },
      { title: "Set aside", rows: rows.filter((row) => aside.has(row.id)), first: FIRST },
    ].filter((part) => part.rows.length > 0);
    return { today, rows, parts, now, aside, learned: learnedMistakes().flatMap(({ question, learnedOn }) => {
      const full = findQuestion(question.id);
      return full ? [{ question: full, learnedOn }] : [];
    }) };
  });
  // Removed rows stay on screen with an Undo until the page is left
  const [removed, setRemoved] = useState<Record<string, MistakeEntry>>({});
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  const live = view.rows.filter((row) => !removed[row.id]);
  const due = live.filter((row) => view.now.has(row.id));
  const aside = live.filter((row) => view.aside.has(row.id)).length;
  const next = live.find((row) => row.entry.dueOn > view.today)?.entry.dueOn;
  const dueIn = (section: string) => due.filter((row) => row.question.section === section).length;

  const { reviews: enough } = dayShare(loadMistakes(), view.today);
  const piledUp = isPiledUp(loadMistakes(), view.today);
  const calm = enough === 0 ? "they can wait today" : piledUp || enough < DAILY_REVIEWS ? `${enough} is enough today` : `${enough} a day is enough`;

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
          <p className="a-lede">
            {piledUp
              ? "Get a question right three times and it's learned. You work on about 40 at a time. When you learn one, a new one joins."
              : `A miss comes back ${missReturns(view.today) === "in a day or two" ? "in a day or two" : "the next day"}, 3 days later, then 7 days after that. Get it right all three times and it's learned.`}
          </p>
        </div>
      </div>

      <div className={view.learned.length > 0 ? "a-score" : undefined}>
        <section className="a-panel a-next" aria-label="Due today">
          <div>
            <p className="a-panel-title a-num">{live.length > 0 ? aside > 0 ? `${live.length - aside} active` : `${due.length} due today` : view.learned.length > 0 ? "All caught up" : "Nothing to review yet"}</p>
            <p className="a-sub a-num">
              {live.length > 0
                ? `${aside > 0 ? `${aside} set aside` : `${live.length} in your queue`}${due.length > enough ? ` · ${calm}` : ""}`
                : `${view.learned.length > 0 ? "New misses" : "Questions you miss"} in tests, topic practice or the daily question come back here.`}
              {due.length === 0 && next && ` · next review ${dayLabel(next, "short")}`}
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
              <Link to="/practice" className="a-btn a-btn-primary">
                Choose a skill
              </Link>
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

      {view.rows.length > 0 && (
        <div>
          {view.parts.map(({ title, rows, first }) => {
            const count = rows.filter((row) => !removed[row.id]).length;
            return (
              <section key={title} className="a-card" aria-label={title}>
                <div className="a-card-head">
                  <h2 className="a-h2">{title}</h2>
                  {rows.length > first ? (
                    <button type="button" className="a-link" aria-expanded={!!opened[title]} onClick={() => setOpened({ ...opened, [title]: !opened[title] })}>
                      {opened[title] ? "Show fewer" : `See all ${count}`}
                    </button>
                  ) : (
                    <span className="a-sub a-num">{count}</span>
                  )}
                </div>
                <ul className="m-list">
                  {(opened[title] ? rows : rows.slice(0, first)).map(({ id, question, entry }) => {
                    const text = snippet(question);
                    const right = entry.box - 1;
                    if (removed[id]) {
                      return (
                        <li key={id} className="m-row" data-keep>
                          <span className="m-body a-sub">Removed</span>
                          <button type="button" className="a-mistake-action" aria-label={`Undo remove: ${text}`} onClick={() => undo(id)}>
                            Undo
                          </button>
                        </li>
                      );
                    }
                    return (
                      <li key={id} className="m-row">
                        <span className="m-tank a-num" role="img" aria-label={`Right ${right} of 3 times`}>
                          {right > 0 && <Liquid level={right / 3} />}
                          {right}/3
                        </span>
                        <div className="m-body">
                          <Link to={`/mistakes/review?id=${encodeURIComponent(id)}`} className="m-text" aria-label={`${entry.dueOn > view.today ? "Practice" : "Review"} this question: ${text}`}>
                            {snippet(question, 140)}
                          </Link>
                          <p className="a-sub">
                            {question.domain} · {DIFFICULTY[question.difficulty]}
                            {entry.dueOn > view.today && !view.aside.has(id) && <> · <span className="m-day">{dayLabel(entry.dueOn, "short")}</span></>}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="a-icon-btn m-remove"
                          aria-label={`Remove from mistakes: ${text}`}
                          title="Remove"
                          onClick={() => remove(id)}
                        >
                          <X size={18} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <span className="a-chev" aria-hidden="true" />
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
