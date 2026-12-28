import { findQuestionInfo } from "../data/questions";
import type { DifficultyLevel, SectionType } from "../data/schemas/question-schema";
import { gradeSingleQuestion } from "../engine/scoring-engine";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import type { TopicAnswers } from "./topic-answers";

export type AccuracyTone = "low" | "mid" | "high";

export function accuracyTone(pct: number): AccuracyTone {
  if (pct < 60) return "low";
  if (pct < 80) return "mid";
  return "high";
}

const TONE_LABELS = { low: "Needs work", mid: "On track", high: "Strong" } as const;

export function accuracyLabel(pct: number): (typeof TONE_LABELS)[AccuracyTone] {
  return TONE_LABELS[accuracyTone(pct)];
}

/** Test-day seconds per question: 32 min / 27 and 35 min / 22 */
export const TEST_DAY_PACE = { rw: 71, math: 95 } as const;

/** The eight topics, grouped the way the SAT groups them */
export const SECTION_DOMAINS = [
  { title: "Reading and Writing", domains: ["Craft and Structure", "Information and Ideas", "Standard English Conventions", "Expression of Ideas"] },
  { title: "Math", domains: ["Algebra", "Advanced Math", "Problem-Solving and Data Analysis", "Geometry and Trigonometry"] },
];

/** The skills of one topic: its place in the Practice list */
export const topicLink = (domain: string) => `/practice#${domain.toLowerCase().replace(/[^a-z]+/g, "-")}`;

export interface GradedAnswer {
  questionId: string;
  section: SectionType;
  domain: string;
  difficulty: DifficultyLevel;
  correct: boolean;
}

/** null when the question left the bank */
export function gradeAnswer(questionId: string, answer: string | null): GradedAnswer | null {
  const question = findQuestionInfo(questionId);
  if (!question) return null;
  return {
    questionId,
    section: question.section,
    domain: question.domain,
    difficulty: question.difficulty,
    correct: gradeSingleQuestion(question, answer).outcome === "correct",
  };
}

export function gradeRun(run: Pick<CompletedRunRecord, "submittedAnswers"> & { correctCount?: number | null }): GradedAnswer[] {
  return Object.entries(run.submittedAnswers).flatMap(([questionId, answer]) => {
    // A blank in a test that was left was never tried
    if (run.correctCount === null && !answer?.trim()) return [];
    return gradeAnswer(questionId, answer) ?? [];
  });
}

/** Every answer from the tests, from topic practice once it was checked (until then it can still change), and from the daily questions */
function gradeAll(runs: CompletedRunRecord[], practice: TopicAnswers, daily: GradedAnswer[]): GradedAnswer[] {
  const checked = Object.entries(practice).flatMap(([id, { answer, checked }]) => (checked ? [[id, answer] as const] : []));
  return [...runs.flatMap(gradeRun), ...gradeRun({ submittedAnswers: Object.fromEntries(checked) }), ...daily];
}

const percent = (correct: number, attempted: number) => Math.round((correct / attempted) * 100);

export interface DomainStat {
  section: SectionType;
  domain: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export function buildDomainStats(runs: CompletedRunRecord[], practice: TopicAnswers, daily: GradedAnswer[] = []): DomainStat[] {
  const byDomain = new Map<string, DomainStat>();
  for (const answer of gradeAll(runs, practice, daily)) {
    const stat = byDomain.get(answer.domain) ?? {
      section: answer.section,
      domain: answer.domain,
      attempted: 0,
      correct: 0,
      accuracy: 0,
    };
    stat.attempted += 1;
    if (answer.correct) stat.correct += 1;
    byDomain.set(answer.domain, stat);
  }
  return [...byDomain.values()]
    .map((stat) => ({ ...stat, accuracy: percent(stat.correct, stat.attempted) }))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
}

export type DifficultyStats = Record<DifficultyLevel, { attempted: number; correct: number; accuracy: number | null }>;

export function buildDifficultyStats(runs: CompletedRunRecord[], practice: TopicAnswers, daily: GradedAnswer[] = []): DifficultyStats {
  const stats: DifficultyStats = {
    easy: { attempted: 0, correct: 0, accuracy: null },
    medium: { attempted: 0, correct: 0, accuracy: null },
    hard: { attempted: 0, correct: 0, accuracy: null },
  };
  for (const answer of gradeAll(runs, practice, daily)) {
    stats[answer.difficulty].attempted += 1;
    if (answer.correct) stats[answer.difficulty].correct += 1;
  }
  for (const level of Object.values(stats)) {
    level.accuracy = level.attempted > 0 ? percent(level.correct, level.attempted) : null;
  }
  return stats;
}

export interface PracticeStats {
  runs: number;
  seconds: number;
  accuracy: number | null;
  pace: { rw: number | null; math: number | null };
}

export function buildPracticeStats(all: CompletedRunRecord[]): PracticeStats {
  const runs = all.filter(isFinished);
  const pace = (section: SectionType) => {
    const own = runs.filter((run) => run.runType === section);
    const questions = own.reduce((sum, run) => sum + run.totalQuestions, 0);
    return questions > 0 ? Math.round(own.reduce((sum, run) => sum + run.elapsedSeconds, 0) / questions) : null;
  };
  const totalQuestions = runs.reduce((sum, run) => sum + run.totalQuestions, 0);
  const totalCorrect = runs.reduce((sum, run) => sum + (run.correctCount ?? 0), 0);
  return {
    runs: runs.length,
    seconds: runs.reduce((sum, run) => sum + run.elapsedSeconds, 0),
    accuracy: totalQuestions > 0 ? percent(totalCorrect, totalQuestions) : null,
    pace: { rw: pace("rw"), math: pace("math") },
  };
}
