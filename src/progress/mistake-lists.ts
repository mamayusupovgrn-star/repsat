import { findQuestionInfo } from "../data/questions";
import type { QuestionInfo } from "../data/schemas/question-schema";
import { loadMistakes, reviewIds, setAside, todaysReviews, type MistakeEntry } from "./mistakes";

/** What the two pages about mistakes show. The loader (page-questions.ts) downloads just that text before they open. */

/** Shown of a part until the rest are asked for. Today's part starts with the ones Today asks for instead. */
const FIRST = 10;

export interface MistakeRow {
  id: string;
  info: QuestionInfo;
  entry: MistakeEntry;
}

/** The Mistakes page: every mistake, and the parts of its list */
export function mistakeLists(today: string) {
  const queue = loadMistakes();
  const { ids: share } = todaysReviews(queue, today);
  const rows: MistakeRow[] = Object.entries(queue)
    .flatMap(([id, entry]) => {
      const info = findQuestionInfo(id);
      return info ? [{ id, entry, info }] : [];
    })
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
  return { rows, parts, now, aside };
}

/** The questions of /mistakes/review; MistakeReviewPage lists its addresses */
export function reviewSession(params: URLSearchParams, today: string) {
  const queue = loadMistakes();
  const wanted = params.get("id")?.split(",").filter((id) => queue[id]);
  const section = params.get("section");
  const practiceOnly = wanted ? wanted.some((id) => queue[id].dueOn > today) : params.get("early") === "1";
  const share = params.get("today") === "1" ? todaysReviews(queue, today) : null;
  const ids = wanted
    ? wanted
    : practiceOnly
      ? Object.keys(queue).sort((a, b) => queue[a].dueOn.localeCompare(queue[b].dueOn))
      : (share?.ids ?? reviewIds(queue, today));
  return {
    ids: ids.filter((id) => {
      const info = findQuestionInfo(id);
      return info && (!section || info.section === section);
    }),
    practiceOnly,
    waiting: share?.waiting ?? 0,
  };
}
