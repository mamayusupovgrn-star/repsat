import { recordActivity } from "./activity";
import { addDays, toIsoDay } from "./dates";
import { addMistakes } from "./mistakes";
import { gradeAnswer } from "./stats";
import { loadTopicAnswers, markTopicAnswersChecked } from "./topic-answers";

/** Grades the topic answers that were left without Check. They count for the day they were given. */
export function settleTopicAnswers(): void {
  const left = Object.entries(loadTopicAnswers()).filter(([, entry]) => !entry.checked);
  if (left.length === 0) return;
  markTopicAnswersChecked(left.map(([id]) => id));
  for (const [id, { answer, at }] of left) {
    const graded = gradeAnswer(id, answer);
    if (!graded) continue; // the question left the bank
    const day = toIsoDay(new Date(at));
    recordActivity(day, 1);
    if (!graded.correct) addMistakes([id], day, addDays(day, 1));
  }
}
