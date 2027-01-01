import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown, X } from "lucide-react";
import { findPoolTopic, skillOf } from "../data/pool";
import { findQuestion, loadQuestions } from "../data/question-store";
import type { QuestionInfo } from "../data/schemas/question-schema";
import { dayLabel, toIsoDay } from "../progress/dates";
import { mistakeLists } from "../progress/mistake-lists";
import { DAILY_REVIEWS, dayShare, isPiledUp, learnedMistakes, loadMistakes, missReturns, removeMistake, restoreMistake, todaysReviews, type MistakeEntry } from "../progress/mistakes";
import { Liquid } from "../components/app/Liquid";
import { DIFFICULTY } from "../components/practice/difficulty";
import { snippet } from "../components/practice/snippet";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";

const SECTIONS = [
  { id: "rw", label: "R&W" },
  { id: "math", label: "Math" },
] as const;

/** The start of a question. Without its text, as offline, the skill it is about. */
function textOf({ id, domain }: QuestionInfo, most?: number): string {
  const question = findQuestion(id);
  return question ? snippet(question, most) : (findPoolTopic(skillOf(id) ?? "")?.skill ?? domain);
}

export function MistakesPage() {
  usePageMeta(...PAGES["/mistakes"]);
  const [view] = useState(() => {
    const today = toIsoDay(new Date());
    return { today, ...mistakeLists(today), learned: learnedMistakes() };
  });
  // Removed rows stay on screen with an Undo until the page is left
  const [removed, setRemoved] = useState<Record<string, MistakeEntry>>({});
  // The text of a list's first questions is here when the page opens. The others come when it is opened, or a pile would take long.
  const [opened, setOpened] = useState<Record<string, boolean | "loading">>({});
  const toggle = (title: string, ids: string[]) => {
    const set = (to: boolean | "loading") => setOpened((prev) => ({ ...prev, [title]: to }));
    if (opened[title]) return set(false);
    const wait = loadQuestions(ids);
    set(wait ? "loading" : true);
    const open = () => set(true);
    wait?.then(open, open);
  };

  const live = view.rows.filter((row) => !removed[row.id]);
  const due = live.filter((row) => view.now.has(row.id));
  const aside = live.filter((row) => view.aside.has(row.id)).length;
  const next = live.find((row) => row.entry.dueOn > view.today)?.entry.dueOn;
  const dueIn = (section: string) => due.filter((row) => row.info.section === section).length;

  const { reviews: enough } = dayShare(loadMistakes(), view.today);
  const piledUp = isPiledUp(loadMistakes(), view.today);
  const finished = todaysReviews(loadMistakes(), view.today).done >= enough;
  const calm = enough === 0 ? "they can wait today" : finished ? "you've done enough for today" : piledUp || enough < DAILY_REVIEWS ? `${enough} is enough today` : `${enough} a day is enough`;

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
      <div className="a-scene">
        <header>
          <h1 className="a-h1">Mistakes</h1>
          <p className="a-lede">
            {piledUp
              ? "Get a question right three times and it's learned. You work on about 40 at a time. When you learn one, a new one joins."
              : `A miss comes back ${missReturns(view.today) === "in a day or two" ? "in a day or two" : "the next day"}, 3 days later, then 7 days after that. Get it right all three times and it's learned.`}
          </p>
        </header>

        <div className="m-top">
          <section className="a-next" aria-label="Due today">
            <div>
              <p className="a-panel-title a-num">{live.length > 0 ? aside > 0 ? `${live.length - aside} active` : `${due.length} due today` : view.learned.length > 0 ? "All caught up" : "Nothing to review yet"}</p>
              <p className="a-sub a-num">
                {live.length > 0
                  ? `${aside > 0 ? `${aside} set aside` : `${live.length} in your queue`}${due.length > (finished ? 0 : enough) ? ` · ${calm}` : ""}`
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
            <section className="a-score-part" aria-label="Learned">
              <p className="r-score-num">{view.learned.length}</p>
              <p>{live.length > 0 ? `learned, ${live.length} still coming back` : "learned, none left to review"}</p>
            </section>
          )}
        </div>
      </div>
      {/* As full as the mistakes so far are learned */}
      <div className="a-scene a-foot">
        <Liquid level={view.learned.length / Math.max(1, view.learned.length + live.length)} />
      </div>

      {view.learned.length > 0 && (
        <details
          className="a-learned-list"
          onToggle={(event) => event.currentTarget.open && !opened.Learned && toggle("Learned", view.learned.map(({ question }) => question.id))}
        >
          <summary>
            See what you learned
            <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
          </summary>
          <ul>
            {view.learned.map(({ question, learnedOn }) => (
              <li key={question.id} className="a-mistake">
                <p>{opened.Learned === true ? textOf(question) : "Loading…"}</p>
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
                    <button type="button" className="a-link" aria-expanded={opened[title] === true} aria-busy={opened[title] === "loading"} onClick={() => opened[title] !== "loading" && toggle(title, rows.map(({ id }) => id))}>
                      {opened[title] === "loading" ? "Loading…" : opened[title] ? "Show fewer" : `See all ${count}`}
                    </button>
                  ) : (
                    <span className="a-sub a-num">{count}</span>
                  )}
                </div>
                <ul className="m-list">
                  {(opened[title] === true ? rows : rows.slice(0, first)).map(({ id, info, entry }) => {
                    const text = textOf(info);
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
                            {textOf(info, 140)}
                          </Link>
                          <p className="a-sub">
                            {info.domain} · {DIFFICULTY[info.difficulty]}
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
