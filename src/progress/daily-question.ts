import { findQuestionInfo } from "../data/question-store";
import type { QuestionInfo } from "../data/schemas/question-schema";
import { seenQuestionIds } from "../practice-test/store";
import { loadDailyAttempts, pickDailyQuestion } from "./daily";

/** The day's question for this student: the one they answered, or else one they haven't met */
export function dailyQuestion(day: string): QuestionInfo {
  const answered = loadDailyAttempts()[day];
  return (answered && findQuestionInfo(answered.questionId)) ?? pickDailyQuestion(day, seenQuestionIds());
}
