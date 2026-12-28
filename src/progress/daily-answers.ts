import { loadDailyAttempts } from "./daily";
import { type DatedAnswer, gradeAnswer } from "./stats";

/**
 * The daily questions, for the topic stats. Mistake reviews stay out: the student has seen those questions
 * with their explanations, so a right answer says little about the topic.
 */
export function loadDailyAnswers(): DatedAnswer[] {
  return Object.entries(loadDailyAttempts()).flatMap(([day, { questionId, answer }]) => {
    const graded = gradeAnswer(questionId, answer);
    return graded ? { ...graded, day } : [];
  });
}
