import { loadDailyAttempts } from "./daily";
import { learnedMistakes, loadMistakes } from "./mistakes";
import { gradeAnswer, type GradedAnswer } from "./stats";

/**
 * The daily questions and the mistake reviews, for the topic stats. A review isn't saved answer by answer: the
 * step a mistake is on says how often it was answered right since the last miss.
 */
export function loadReviewAnswers(): GradedAnswer[] {
  const daily = Object.values(loadDailyAttempts()).flatMap(({ questionId, answer }) => gradeAnswer(questionId, answer) ?? []);
  const rights: Array<[string, number]> = [
    ...Object.entries(loadMistakes()).map(([id, { box }]): [string, number] => [id, box - 1]),
    ...learnedMistakes().map(({ question }): [string, number] => [question.id, 3]),
  ];
  const reviews = rights.flatMap(([id, times]) => {
    const graded = gradeAnswer(id, null);
    return graded ? Array.from({ length: times }, () => ({ ...graded, correct: true })) : [];
  });
  return [...daily, ...reviews];
}
