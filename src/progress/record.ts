import type { RunSubmissionResult } from "../engine/scoring-engine";
import { isFinished, type QuestionAttemptState } from "../storage/storage-schema";
import { recordActivity } from "./activity";
import { addDays, toIsoDay } from "./dates";
import { addMistakes } from "./mistakes";

/**
 * Feeds a finished R&W or Math run into the mistakes queue and the activity log. In one left while its clock ran
 * out, the blanks were never tried: only wrong answers are mistakes, and it counts for the day it was taken.
 * Each answer counts for the day it was given, so a test that goes past midnight keeps both days.
 * The misses come back the next day: right after the test, its answers are still fresh.
 */
export function recordRunPractice(
  result: RunSubmissionResult,
  now: Date,
  startedAt: Date = now,
  attempts: Record<string, Pick<QuestionAttemptState, "answeredOn">> = {},
): void {
  const finished = isFinished(result);
  const day = toIsoDay(finished ? now : startedAt);
  addMistakes(
    result.questionResults.filter((item) => finished ? item.outcome !== "correct" : item.outcome === "incorrect").map((item) => item.questionId),
    day,
    addDays(day, 1),
  );
  const counts: Record<string, number> = {};
  for (const { questionId, outcome } of result.questionResults) {
    const blank = outcome === "unanswered";
    if (blank && !finished) continue;
    const on = (blank ? undefined : attempts[questionId]?.answeredOn) ?? day;
    counts[on] = (counts[on] ?? 0) + 1;
  }
  for (const [on, count] of Object.entries(counts)) recordActivity(on, count);
}
