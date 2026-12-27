import type { RunSubmissionResult } from "../engine/scoring-engine";
import { isFinished } from "../storage/storage-schema";
import { recordActivity } from "./activity";
import { addDays, toIsoDay } from "./dates";
import { addMistakes } from "./mistakes";

/**
 * Feeds a finished R&W or Math run into the mistakes queue and the activity log. In one left while its clock ran
 * out, the blanks were never tried: only wrong answers are mistakes, and it counts for the day it was taken.
 * The misses come back the next day: right after the test, its answers are still fresh.
 */
export function recordRunPractice(result: RunSubmissionResult, now: Date, startedAt: Date = now): void {
  const finished = isFinished(result);
  const day = toIsoDay(finished ? now : startedAt);
  addMistakes(
    result.questionResults.filter((item) => finished ? item.outcome !== "correct" : item.outcome === "incorrect").map((item) => item.questionId),
    day,
    addDays(day, 1),
  );
  recordActivity(day, finished ? result.totalQuestions : result.answeredCount);
}
