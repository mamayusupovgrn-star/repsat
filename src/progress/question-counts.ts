import { COUNT_KEY, COUNT_URL } from "../config/counts";
import { COUNT_STORAGE_KEY } from "../storage/storage-schema";
import { loadRunHistory } from "../storage/storage-service";
import { loadDailyAttempts } from "./daily";
import { learnedMistakes, loadMistakes } from "./mistakes";
import { checkedTopicIds } from "./topic-answers";

/** The most answers the database takes at once */
const MOST = 60;

/** Off by the student's choice, and in a browser that can't keep the choice or what was answered before */
export function countsAnswers(): boolean {
  try {
    return localStorage.getItem(COUNT_STORAGE_KEY) !== "off";
  } catch {
    return false;
  }
}

export function setCountsAnswers(on: boolean): void {
  try {
    if (on) localStorage.removeItem(COUNT_STORAGE_KEY);
    else localStorage.setItem(COUNT_STORAGE_KEY, "off");
  } catch {
    // storage blocked: nothing is counted there anyway
  }
}

/** The questions whose answer this student has seen, blanks of a test too */
const seenIds = () =>
  new Set([
    ...loadRunHistory().runs.flatMap((run) => Object.keys(run.submittedAnswers)),
    ...checkedTopicIds(),
    ...Object.values(loadDailyAttempts()).map(({ questionId }) => questionId),
    ...Object.keys(loadMistakes()),
    ...learnedMistakes().map(({ question }) => question.id),
  ]);

/**
 * Adds each question's first try to its totals of right and wrong answers, which show the ones that are too easy, too
 * hard or wrong. Call it before the answers are saved: a question that is already in the progress isn't a first try.
 * Nothing about the student goes with it, their sign-in included. One that can't be sent is lost.
 */
export function countFirstTries(answers: Array<{ id: string; correct: boolean }>): void {
  if (!COUNT_URL || answers.length === 0 || !countsAnswers()) return;
  const seen = seenIds();
  const tries = answers.filter(({ id }) => !seen.has(id));
  for (let at = 0; at < tries.length; at += MOST) {
    const some = tries.slice(at, at + MOST);
    const idsOf = (right: boolean) => some.filter(({ correct }) => correct === right).map(({ id }) => id);
    fetch(COUNT_URL, {
      method: "POST",
      keepalive: true, // the student may be leaving the page
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { apikey: COUNT_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ correct: idsOf(true), wrong: idsOf(false) }),
    }).catch(() => {});
  }
}
