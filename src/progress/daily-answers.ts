import { loadDailyAttempts } from "./daily";
import { gradeAnswer, type GradedAnswer } from "./stats";

/**
 * The daily questions, for the topic stats. Mistake reviews stay out: the student has seen those questions
 * with their explanations, so a right answer says little about the topic.
 */
export function loadDailyAnswers(): GradedAnswer[] {
  return Object.values(loadDailyAttempts()).flatMap(({ questionId, answer }) => gradeAnswer(questionId, answer) ?? []);
}
