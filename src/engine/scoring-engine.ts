import type {
  QuestionBank,
  QuestionInfo,
  QuestionType,
  RunType,
  SectionType,
} from "../data/schemas/question-schema";
import { gradeGridInAnswer } from "./grid-in-validator";

export type QuestionOutcome = "correct" | "incorrect" | "unanswered";

export interface GradedQuestionResult {
  questionId: string;
  questionNumber: number;
  section: SectionType;
  domain: string;
  type: QuestionType;
  submittedAnswer: string | null;
  correctAnswerDisplay: string;
  outcome: QuestionOutcome;
  flagged: boolean;
  /** Whole seconds on this question; undefined when the run has no times */
  seconds?: number;
}

export interface RunSubmissionResult {
  runType: RunType;
  moduleTitle: string;
  timingMode: "timed" | "untimed";
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  flaggedCount: number;
  correctCount: number | null;
  accuracyPercent: number | null;
  elapsedSeconds: number;
  averageSecondsPerQuestion: number;
  /** The seconds a question can take for the module to end in time; null in untimed mode */
  paceSeconds: number | null;
  expiredByTimer: boolean;
  questionResults: GradedQuestionResult[];
}

/**
 * Grades a single MCQ or Grid-In question. Delegates Grid-In validation strictly
 * to exact BigInt rational / accepted decimal matching via gradeGridInAnswer.
 */
export function gradeSingleQuestion(
  question: QuestionInfo,
  submittedAnswer: string | null,
): { outcome: QuestionOutcome; correctAnswerDisplay: string } {
  const correctAnswerDisplay =
    question.type === "mcq"
      ? question.correctAnswer
      : question.acceptedAnswers.displayAnswer;

  if (submittedAnswer === null || submittedAnswer.trim() === "") {
    return {
      outcome: "unanswered",
      correctAnswerDisplay,
    };
  }

  const isCorrect =
    question.type === "mcq"
      ? submittedAnswer === question.correctAnswer
      : gradeGridInAnswer(submittedAnswer, question.acceptedAnswers);

  return {
    outcome: isCorrect ? "correct" : "incorrect",
    correctAnswerDisplay,
  };
}

/**
 * Scores a completed or timed-out practice run, clamping timed elapsed duration
 * to defaultDurationSeconds and leaving Intro Mini-Run score fields as null.
 */
export function scoreCompletedRun(params: {
  bank: QuestionBank;
  timingMode: "timed" | "untimed";
  attempts: Record<string, { answer: string | null; flagged: boolean }>;
  /** Left out for a run without times */
  questionSeconds?: Record<string, number>;
  startedAtEpochMs: number;
  submittedAtEpochMs: number;
  expiredByTimer: boolean;
}): RunSubmissionResult {
  const {
    bank,
    timingMode,
    attempts,
    questionSeconds,
    startedAtEpochMs,
    submittedAtEpochMs,
    expiredByTimer,
  } = params;

  const totalQuestions = bank.questions.length;

  const rawElapsedSeconds = Number.isFinite(submittedAtEpochMs - startedAtEpochMs)
    ? Math.max(0, Math.round((submittedAtEpochMs - startedAtEpochMs) / 1000))
    : 0;

  const elapsedSeconds =
    timingMode === "timed" && bank.defaultDurationSeconds !== null
      ? Math.min(rawElapsedSeconds, Math.max(0, bank.defaultDurationSeconds))
      : rawElapsedSeconds;

  const averageSecondsPerQuestion =
    totalQuestions > 0 ? Math.round(elapsedSeconds / totalQuestions) : 0;

  const paceSeconds =
    timingMode === "timed" && bank.defaultDurationSeconds !== null && totalQuestions > 0
      ? Math.round(bank.defaultDurationSeconds / totalQuestions)
      : null;

  let answeredCount = 0;
  let unansweredCount = 0;
  let flaggedCount = 0;
  let rawCorrectCount = 0;

  const questionResults: GradedQuestionResult[] = bank.questions.map(
    (question, index) => {
      const attempt = attempts[question.id];
      const rawAnswer = attempt?.answer ?? null;
      const submittedAnswer =
        rawAnswer !== null && rawAnswer.trim() !== "" ? rawAnswer : null;
      const flagged = attempt?.flagged ?? false;

      if (flagged) {
        flaggedCount += 1;
      }

      const { outcome, correctAnswerDisplay } = gradeSingleQuestion(
        question,
        submittedAnswer,
      );

      if (outcome === "unanswered") {
        unansweredCount += 1;
      } else {
        answeredCount += 1;
        if (outcome === "correct") {
          rawCorrectCount += 1;
        }
      }

      return {
        questionId: question.id,
        questionNumber: index + 1,
        section: question.section,
        domain: question.domain,
        type: question.type,
        submittedAnswer,
        correctAnswerDisplay,
        outcome,
        flagged,
        seconds: questionSeconds && Math.round(questionSeconds[question.id] ?? 0),
      };
    },
  );

  const isIntro = bank.bankId === "intro";
  const correctCount = isIntro ? null : rawCorrectCount;
  const accuracyPercent = isIntro
    ? null
    : totalQuestions > 0
      ? Math.round((rawCorrectCount / totalQuestions) * 1000) / 10
      : 0;

  return {
    runType: bank.bankId,
    moduleTitle: bank.title,
    timingMode,
    totalQuestions,
    answeredCount,
    unansweredCount,
    flaggedCount,
    correctCount,
    accuracyPercent,
    elapsedSeconds,
    averageSecondsPerQuestion,
    paceSeconds,
    expiredByTimer,
    questionResults,
  };
}
