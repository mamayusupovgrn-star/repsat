import { findQuestionInfo } from "../data/questions";
import type { QuestionInfo } from "../data/schemas/question-schema";
import { LEARNED_STORAGE_KEY, MISTAKES_STORAGE_KEY, type CompletedRunRecord } from "../storage/storage-schema";
import { loadRunHistory, loadTestDate } from "../storage/storage-service";
import { loadActivity, recordActivity } from "./activity";
import { loadDailyAnswers } from "./daily-answers";
import { addDays, ISO_DAY, toIsoDay } from "./dates";
import { isResting, satMoment } from "./sat-days";
import { gradeAll, gradeRun } from "./stats";
import { loadTopicAnswers, type TopicAnswers } from "./topic-answers";
import { isLastDays, testToAsk } from "./test-days";
import { isMeasured } from "./weak-skills";

export interface MistakeEntry {
  box: 1 | 2 | 3;
  dueOn: string;
  addedOn: string;
  /** The last day it was answered in a review */
  reviewedOn?: string;
  /** A review answer that wasn't checked yet, and its day. It is graded once the student is out of the review. */
  given?: { answer: string; on: string };
}

export type MistakeQueue = Record<string, MistakeEntry>;

/** Days until the next review after a correct answer in each box */
export const NEXT_GAP = { 1: 3, 2: 7 } as const;

function isEntry(value: unknown): value is MistakeEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    (entry.box === 1 || entry.box === 2 || entry.box === 3) &&
    typeof entry.dueOn === "string" &&
    ISO_DAY.test(entry.dueOn) &&
    typeof entry.addedOn === "string" &&
    ISO_DAY.test(entry.addedOn)
  );
}

function isGiven(value: unknown): value is MistakeEntry["given"] & object {
  if (typeof value !== "object" || value === null) return false;
  const { answer, on } = value as Record<string, unknown>;
  return typeof answer === "string" && typeof on === "string" && ISO_DAY.test(on);
}

export function loadMistakes(): MistakeQueue {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(MISTAKES_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    const queue: MistakeQueue = {};
    for (const [id, entry] of Object.entries(raw)) {
      if (!isEntry(entry)) continue;
      const { box, dueOn, addedOn, reviewedOn, given } = entry;
      queue[id] = { box, dueOn, addedOn, ...(typeof reviewedOn === "string" && { reviewedOn }), ...(isGiven(given) && { given }) };
    }
    return queue;
  } catch {
    return {};
  }
}

function saveMistakes(queue: MistakeQueue): void {
  try {
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // storage full or blocked: the queue is rebuilt from the next run
  }
}

/** Question id → the day it was answered right for the third time */
function loadLearned(): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LEARNED_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([, day]) => typeof day === "string" && ISO_DAY.test(day)));
  } catch {
    return {};
  }
}

function saveLearned(learned: Record<string, string>): void {
  try {
    localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify(learned));
  } catch {
    // storage full or blocked: the count misses this one
  }
}

/** The mistakes answered right three times, newest first. One that was missed again is a mistake, not learned. */
export function learnedMistakes(): Array<{ question: QuestionInfo; learnedOn: string }> {
  const queue = loadMistakes();
  return Object.entries(loadLearned())
    .flatMap(([id, learnedOn]) => {
      const question = queue[id] ? undefined : findQuestionInfo(id);
      return question ? [{ question, learnedOn }] : [];
    })
    .sort((a, b) => b.learnedOn.localeCompare(a.learnedOn));
}

/** How far the mistakes are, each counted by its right answers since the last miss, and the one to show with them */
export function mistakeProgress() {
  const learned = learnedMistakes();
  const live = Object.entries(loadMistakes()).flatMap(([id, { box, dueOn }]) => {
    const question = findQuestionInfo(id);
    return question ? [{ id, domain: question.domain, right: box - 1, dueOn }] : [];
  });
  const rightBy = (times: number) => live.filter(({ right }) => right >= times).length + learned.length;
  const [closest] = live.filter(({ right }) => right > 0).sort((a, b) => b.right - a.right || a.dueOn.localeCompare(b.dueOn));
  const last = learned[0];
  return {
    total: rightBy(0),
    once: rightBy(1),
    twice: rightBy(2),
    learned: learned.length,
    card: last
      ? { id: last.question.id, domain: last.question.domain, learnedOn: last.learnedOn, right: 3, more: learned.length - 1 }
      : closest && { id: closest.id, domain: closest.domain, learnedOn: undefined, right: closest.right, more: rightBy(1) - 1 },
  };
}

export function addMistakes(ids: string[], today: string, dueOn = today): void {
  const queue = loadMistakes();
  for (const id of ids) {
    queue[id] = { ...queue[id], box: 1, dueOn, addedOn: queue[id]?.addedOn ?? today, given: undefined };
  }
  saveMistakes(queue);
  const learned = loadLearned();
  const missedAgain = ids.filter((id) => id in learned);
  if (missedAgain.length > 0) {
    for (const id of missedAgain) delete learned[id];
    saveLearned(learned);
  }
}

export function answerMistake(id: string, correct: boolean, today: string): "promoted" | "mastered" | "reset" {
  const queue = loadMistakes();
  const entry = queue[id];
  let outcome: "promoted" | "mastered" | "reset";
  if (!entry || !correct) {
    queue[id] = { box: 1, dueOn: addDays(today, 1), addedOn: entry?.addedOn ?? today, reviewedOn: today };
    outcome = "reset";
  } else if (entry.box === 3) {
    delete queue[id];
    saveLearned({ ...loadLearned(), [id]: today });
    outcome = "mastered";
  } else {
    queue[id] = { box: (entry.box + 1) as 2 | 3, dueOn: addDays(today, NEXT_GAP[entry.box]), addedOn: entry.addedOn, reviewedOn: today };
    outcome = "promoted";
  }
  saveMistakes(queue);
  return outcome;
}

/** answerMistake, and what to tell the student about it */
export function reviewMistake(id: string, correct: boolean, today: string): string | { note: string; learned: number } {
  const lost = (loadMistakes()[id]?.box ?? 1) > 1;
  const outcome = answerMistake(id, correct, today);
  if (outcome === "mastered") return { note: "Learned", learned: learnedMistakes().length };
  const testDate = loadTestDate();
  // Of a pile, it is an active one now. Those come back within days, but not on a day that can be promised.
  const active = isPiledUp(loadMistakes(), today) && !isResting(testDate, today);
  if (outcome === "reset") {
    const back = active ? "in a few days" : missReturns(today);
    return `${lost ? "Back to 0 of 3. " : ""}${back === "tomorrow" ? "It returns tomorrow." : `It comes back ${back}.`}`;
  }
  const right = loadMistakes()[id].box - 1;
  return `Right ${right} of 3 times. Next review in ${active ? "about " : ""}${right === 1 ? 3 : 7} days.`;
}

/** What a try outside the schedule tells the student */
export const PRACTICE_ONLY = "Practice only. Its review schedule stays the same.";

/** One sitting of reviews: its unchecked answers are kept as they are given, and each question counts once */
export function openReview() {
  const before = loadMistakes();
  // Another tab may have graded a kept answer meanwhile
  const countedElsewhere = (id: string) => {
    const was = before[id];
    const now = loadMistakes()[id];
    return was !== undefined && (now?.box !== was.box || now.dueOn !== was.dueOn || now.reviewedOn !== was.reviewedOn);
  };
  return {
    load: (): TopicAnswers =>
      Object.fromEntries(
        Object.entries(loadMistakes()).flatMap(([id, { given }]) => (given ? [[id, { answer: given.answer, checked: false, seconds: 0 }]] : [])),
      ),
    save: (answers: TopicAnswers) => {
      const today = toIsoDay(new Date());
      const kept = Object.entries(answers).filter(([id, { checked }]) => !checked && !countedElsewhere(id));
      const queue = loadMistakes();
      for (const [id, { answer }] of kept) {
        // It may have been taken off the mistakes
        const entry = queue[id] ?? { box: 1, dueOn: today, addedOn: today };
        queue[id] = { ...entry, given: answer.trim() ? { answer, on: today } : undefined };
      }
      if (kept.length > 0) saveMistakes(queue);
    },
    grade: (id: string, correct: boolean) => {
      const today = toIsoDay(new Date());
      if (countedElsewhere(id)) return "Already counted in another tab.";
      recordActivity(today, 1);
      if (!loadMistakes()[id]) addMistakes([id], today);
      return reviewMistake(id, correct, today);
    },
  };
}

/** The mistakes answered right at least once since they were last missed */
export function fixedMistakeIds(): Set<string> {
  const queue = Object.entries(loadMistakes()).filter(([, { box }]) => box > 1);
  return new Set([...queue.map(([id]) => id), ...learnedMistakes().map(({ question }) => question.id)]);
}

/** Takes a question out of the queue; returns its entry so it can be put back */
export function removeMistake(id: string): MistakeEntry | undefined {
  const queue = loadMistakes();
  const entry = queue[id];
  if (!entry) return undefined;
  delete queue[id];
  saveMistakes(queue);
  return entry;
}

export function restoreMistake(id: string, entry: MistakeEntry): void {
  saveMistakes({ ...loadMistakes(), [id]: entry });
}

export function dueMistakeIds(queue: MistakeQueue, today: string): string[] {
  return Object.entries(queue)
    .filter(([, entry]) => entry.dueOn <= today)
    .sort(([, a], [, b]) => a.dueOn.localeCompare(b.dueOn) || a.addedOn.localeCompare(b.addedOn))
    .map(([id]) => id);
}

/** About as many reviews as a day has room for next to a test */
export const DAILY_REVIEWS = 10;
/** With more than this many due, reviews take the place of some new questions */
const MANY_DUE = 20;
/**
 * With more than this many, they take the place of all new skill questions on two days of three, and no day can be
 * promised for one to return. Not on every day: a student who misses a lot would never meet a new skill question again.
 */
const PILE = 60;

function answeredToday(queue: MistakeQueue, today: string): number {
  const waiting = Object.entries(queue).filter(([id, { reviewedOn }]) => reviewedOn === today && findQuestionInfo(id)).length;
  return waiting + learnedMistakes().filter(({ learnedOn }) => learnedOn === today).length;
}

/** How many a day started with: the ones already answered count too, or the numbers would change in the middle of it */
const dueThisMorning = (queue: MistakeQueue, today: string) => dueMistakeIds(queue, today).filter(findQuestionInfo).length + answeredToday(queue, today);

export const isPiledUp = (queue: MistakeQueue, today: string): boolean => dueThisMorning(queue, today) > PILE;

/**
 * On a day with a test the mistakes wait one more: with both, it would take most of an hour. On a student's second day
 * that is the module of the section nothing is known about. Told by the days before, so that the day doesn't grow once
 * the test is done.
 */
function waitOn(day: string): boolean {
  if (testToAsk(day)) return true;
  const before = Object.entries(loadActivity()).filter(([on, count]) => count > 0 && on < day);
  if (before.length !== 1) return false;
  const graded = gradeAll(loadRunHistory().runs, loadTopicAnswers(), loadDailyAnswers()).filter((answer) => answer.day < day);
  return !isMeasured(graded, "rw") || !isMeasured(graded, "math");
}

/** When a question that is missed today comes back */
export function missReturns(today: string): "tomorrow" | "in a day or two" | "later" | "after your SAT" {
  if (satMoment(loadTestDate(), today) === "before") return "after your SAT";
  if (isResting(loadTestDate(), today) || isPiledUp(loadMistakes(), today)) return "later";
  return waitOn(addDays(today, 1)) ? "in a day or two" : "tomorrow";
}

/**
 * How many reviews and skill questions a day asks for: 10 and 10, 15 and 5 while many reviews are due, or 20 and none
 * on most days with a pile of them.
 * Fewer of both in the last days before the SAT. No reviews while they wait for a test, or from test day until
 * the student goes on.
 */
export function dayShare(queue: MistakeQueue, today: string): { reviews: number; practice: number } {
  const due = dueThisMorning(queue, today);
  const swapped = due > PILE && (Date.parse(today) / 86_400_000) % 3 !== 2 ? 10 : due > MANY_DUE ? 5 : 0;
  const testDate = loadTestDate();
  const moment = satMoment(testDate, today);
  if (isLastDays(today) && moment === null) return { reviews: waitOn(today) ? 0 : DAILY_REVIEWS, practice: 5 };
  return { reviews: moment === "before" ? 5 : moment === "test" || isResting(testDate, today) || waitOn(today) ? 0 : DAILY_REVIEWS + swapped, practice: 10 - swapped };
}

/**
 * A student works on about this many at a time. Of a big pile every one would be started and few learned: weeks pass
 * between two reviews, and by then most are forgotten.
 */
const GROUP = 40;

/** It was reviewed at least once and isn't learned yet. A right answer shows that too: the day wasn't always kept. */
const isStarted = ({ reviewedOn, box }: MistakeEntry): boolean => reviewedOn !== undefined || box > 1;

/** The nearest to learned first, then the latest: the ones that waited for weeks are mostly forgotten */
const latestFirst = (a: MistakeEntry, b: MistakeEntry): number => b.box - a.box || b.dueOn.localeCompare(a.dueOn);

/** Everything due, in the order a day takes it */
function reviewOrder(queue: MistakeQueue, today: string): string[] {
  const room = GROUP - Object.values(queue).filter(isStarted).length;
  // The sections take turns within a day, or one test's Reading and Writing would hold back its Math
  const seen: Record<string, number> = {};
  const turnIn = (group: string) => (seen[group] = (seen[group] ?? 0) + 1);
  const due = dueMistakeIds(queue, today)
    .flatMap((id) => {
      const { dueOn, box } = queue[id];
      const section = findQuestionInfo(id)?.section;
      const started = isStarted(queue[id]);
      return section ? [{ id, started, turn: turnIn(`${dueOn}${section}${box}${started}`) }] : [];
    })
    .sort(({ id: a, turn }, { id: b, turn: other }) => {
      const byDay = queue[b].box - queue[a].box || queue[a].dueOn.localeCompare(queue[b].dueOn);
      return (room < 0 && isStarted(queue[a]) && isStarted(queue[b]) ? latestFirst(queue[a], queue[b]) : byDay) || turn - other;
    });
  const fresh = due.filter(({ started }) => !started).map(({ id }) => id);
  const started = due.filter((mistake) => mistake.started).map(({ id }) => id);
  // While there is room, new ones take turns with the started ones, or they would wait for weeks. After that they only fill the day.
  const joining = fresh.slice(0, Math.max(0, room));
  const turns = joining.flatMap((id, i) => [id, ...started.slice(i, i + 1)]);
  return [...turns, ...started.slice(joining.length), ...fresh.slice(joining.length)];
}

/** Today's reviews: at most the day's number with the ones already answered today. The rest wait. */
export function todaysReviews(queue: MistakeQueue, today: string): { ids: string[]; done: number; waiting: number } {
  const done = answeredToday(queue, today);
  const due = reviewOrder(queue, today);
  const ids = due.slice(0, Math.max(0, dayShare(queue, today).reviews - done));
  return { ids, done, waiting: due.length - ids.length };
}

/** With a pile, the ones that wait for a place among those a student works on. They have no day yet. */
export function setAside(queue: MistakeQueue, today: string): Set<string> {
  if (!isPiledUp(queue, today)) return new Set();
  const started = Object.keys(queue).filter((id) => isStarted(queue[id])).sort((a, b) => latestFirst(queue[a], queue[b]));
  const fresh = reviewOrder(queue, today).filter((id) => !isStarted(queue[id]));
  const active = new Set([...[...started, ...fresh].slice(0, GROUP), ...todaysReviews(queue, today).ids]);
  return new Set(Object.keys(queue).filter((id) => !active.has(id)));
}

/** All that can be reviewed now: with a pile, the active ones, or the next ones once those are done */
export function reviewIds(queue: MistakeQueue, today: string): string[] {
  if (!isPiledUp(queue, today)) return dueMistakeIds(queue, today);
  const aside = setAside(queue, today);
  const due = reviewOrder(queue, today);
  const active = due.filter((id) => !aside.has(id));
  return active.length > 0 ? active : due.slice(0, DAILY_REVIEWS);
}

/** Seeds the queue from saved runs (newest first) the first time the app sees this browser */
export function backfillMistakes(runs: CompletedRunRecord[], today: string): void {
  try {
    if (localStorage.getItem(MISTAKES_STORAGE_KEY) !== null) return;
  } catch {
    return;
  }
  const newest = new Map<string, boolean>();
  for (const answer of runs.flatMap(gradeRun)) {
    if (!newest.has(answer.questionId)) newest.set(answer.questionId, answer.correct);
  }
  addMistakes(
    [...newest].filter(([, correct]) => !correct).map(([id]) => id),
    today,
  );
}
