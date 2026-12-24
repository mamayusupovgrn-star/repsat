import { getAllSectionQuestions } from "../data/questions";
import type { QuestionInfo } from "../data/schemas/question-schema";
import { DAILY_STORAGE_KEY } from "../storage/storage-schema";
import { ISO_DAY } from "./dates";

/** Whole days since 1970-01-01, from the date itself so the time zone doesn't matter */
function daysSinceEpoch(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Even days take R&W, odd days Math, so sections always alternate */
export function pickDailyQuestion(day: string): QuestionInfo {
  const n = daysSinceEpoch(day);
  const questions = getAllSectionQuestions(n % 2 === 0 ? "rw" : "math");
  return questions[Math.floor(n / 2) % questions.length];
}

export interface DailyAttempt {
  questionId: string;
  answer: string | null;
  correct: boolean;
}

export function loadDailyAttempts(): Record<string, DailyAttempt> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(DAILY_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    const attempts: Record<string, DailyAttempt> = {};
    for (const [day, value] of Object.entries(raw as Record<string, Partial<DailyAttempt>>)) {
      if (
        ISO_DAY.test(day) &&
        typeof value?.questionId === "string" &&
        (typeof value.answer === "string" || value.answer === null) &&
        typeof value.correct === "boolean"
      ) {
        attempts[day] = { questionId: value.questionId, answer: value.answer, correct: value.correct };
      }
    }
    return attempts;
  } catch {
    return {};
  }
}

export function saveDailyAttempt(day: string, attempt: DailyAttempt): void {
  try {
    localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify({ ...loadDailyAttempts(), [day]: attempt }));
  } catch {
    // storage full or blocked: the attempt still counted on screen
  }
}
