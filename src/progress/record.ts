import type { RunSubmissionResult } from "../engine/scoring-engine";
import { isFinished } from "../storage/storage-schema";
import { recordActivity } from "./activity";
import { toIsoDay } from "./dates";
import { addMistakes } from "./mistakes";

/**
 * Feeds a finished R&W or Math run into the mistakes queue and the activity log. In one left while its clock ran
 * out, the blanks were never tried: only wrong answers are mistakes, and it counts for the day it was taken.
 */
export function recordRunPractice(result: RunSubmissionResult, now: Date, startedAt: Date = now): void {
  const today = toIsoDay(now);
  const finished = isFinished(result);
  addMistakes(
    result.questionResults.filter((item) => finished ? item.outcome !== "correct" : item.outcome === "incorrect").map((item) => item.questionId),
    today,
  );
  if (finished) recordActivity(today, result.totalQuestions);
  else recordActivity(toIsoDay(startedAt), result.answeredCount);
}
