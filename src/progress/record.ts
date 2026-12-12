import type { RunSubmissionResult } from "../engine/scoring-engine";
import { recordActivity } from "./activity";
import { toIsoDay } from "./dates";
import { addMistakes } from "./mistakes";

/** Feeds a finished R&W or Math run into the mistakes queue and the activity log */
export function recordRunPractice(result: RunSubmissionResult, now: Date): void {
  const today = toIsoDay(now);
  addMistakes(
    result.questionResults.filter((item) => item.outcome !== "correct").map((item) => item.questionId),
    today,
  );
  recordActivity(today, result.totalQuestions);
}
