import { loadTestDate } from "../storage/storage-service";
import { toIsoDay } from "./dates";
import { loadMistakes, todaysReviews } from "./mistakes";
import { satMoment } from "./sat-days";
import { wordsToday } from "./words";

/** What the next day brings, for a student who has finished this one */
export function tomorrowText(now: Date): string {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  const day = toIsoDay(next);
  const mistakes = todaysReviews(loadMistakes(), day).ids.length;
  // The day before the SAT has no word cards
  const words = satMoment(loadTestDate(), day) ? 0 : wordsToday(next).left.length;
  const back = mistakes > 0 && (mistakes === 1 ? "1 mistake comes back" : `${mistakes} mistakes come back`);
  const waiting = words > 0 && (words === 1 ? "1 word is waiting" : `${words} words are waiting`);
  return `${[back, waiting].filter(Boolean).join(", and ") || "A new question is waiting"}.`;
}
