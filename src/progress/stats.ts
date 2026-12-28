import { findQuestionInfo } from "../data/questions";
import type { DifficultyLevel, SectionType } from "../data/schemas/question-schema";
import { gradeSingleQuestion } from "../engine/scoring-engine";
import { type CompletedRunRecord, isFinished } from "../storage/storage-schema";
import { addDays, toIsoDay } from "./dates";
import type { SavedTopicAnswers } from "./topic-answers";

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

/** With the local day it was given */
export interface DatedAnswer extends GradedAnswer {
  day: string;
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
export function gradeAll(runs: CompletedRunRecord[], practice: SavedTopicAnswers, daily: DatedAnswer[]): DatedAnswer[] {
  const on = (epochMs: number, answers: GradedAnswer[]) => {
    const day = toIsoDay(new Date(epochMs));
    return answers.map((answer) => ({ ...answer, day }));
  };
  return [
    ...runs.flatMap((run) => on(run.completedAtEpochMs, gradeRun(run))),
    ...Object.entries(practice).flatMap(([id, { answer, checked, at }]) => (checked ? on(at, gradeRun({ submittedAnswers: { [id]: answer } })) : [])),
    ...daily,
  ];
}

const percent = (correct: number, attempted: number) => Math.round((correct / attempted) * 100);

export interface DomainStat {
  section: SectionType;
  domain: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export const buildDomainStats = (runs: CompletedRunRecord[], practice: SavedTopicAnswers, daily: DatedAnswer[] = []): DomainStat[] =>
  statsOf(gradeAll(runs, practice, daily));

/** "63% right", or "1 of 2 right" while there are too few answers for a percentage */
export const rightText = ({ correct, attempted }: Tally): string =>
  attempted < 3 ? `${correct} of ${attempted} right` : `${percent(correct, attempted)}% right`;

/** The weakest first */
export function statsOf(answers: GradedAnswer[]): DomainStat[] {
  const byDomain = new Map<string, DomainStat>();
  for (const answer of answers) {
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

export interface Tally {
  attempted: number;
  correct: number;
}

export interface TopicRow extends DomainStat {
  levels: Record<DifficultyLevel, Tally>;
  /** Points up or down lately, 0 for no clear change */
  change: number;
}

export const tally = (answers: GradedAnswer[]): Tally => ({ attempted: answers.length, correct: answers.filter((answer) => answer.correct).length });

const atLevel = <T extends GradedAnswer>(answers: T[], level: DifficultyLevel) => answers.filter((answer) => answer.difficulty === level);

/**
 * The last 14 days against the time before, level by level, so that going on to harder questions doesn't look
 * like getting worse. 0 when there is too little to compare, or when the difference could easily be luck.
 */
function changeLately(answers: DatedAnswer[], today: string): number {
  const since = addDays(today, -13);
  const levels = (["easy", "medium", "hard"] as const)
    .map((level) => {
      const own = atLevel(answers, level);
      return { before: tally(own.filter(({ day }) => day < since)), late: tally(own.filter(({ day }) => day >= since)) };
    })
    .filter(({ before, late }) => before.attempted >= 3 && late.attempted >= 3);
  const sum = (of: (level: (typeof levels)[number]) => number) => levels.reduce((total, level) => total + of(level), 0);

  const before = sum((level) => level.before.attempted);
  const late = sum((level) => level.late.attempted);
  if (before < 10 || late < 10) return 0;
  const right = sum((level) => level.before.correct + level.late.correct) / (before + late);
  const change =
    sum(({ before: b, late: l }) => (b.attempted + l.attempted) * (l.correct / l.attempted - b.correct / b.attempted)) / (before + late);
  // One and a half standard errors
  const luck = 1.5 * Math.sqrt(right * (1 - right) * (1 / before + 1 / late));
  return Math.abs(change) < Math.max(0.1, luck) ? 0 : Math.round(change * 100);
}

/** The topics tried so far, the weakest first */
export function buildTopicMap(runs: CompletedRunRecord[], practice: SavedTopicAnswers, daily: DatedAnswer[], today: string): TopicRow[] {
  const answers = gradeAll(runs, practice, daily);
  return statsOf(answers).map((stat) => {
    const own = answers.filter((answer) => answer.domain === stat.domain);
    return {
      ...stat,
      levels: { easy: tally(atLevel(own, "easy")), medium: tally(atLevel(own, "medium")), hard: tally(atLevel(own, "hard")) },
      change: changeLately(own, today),
    };
  });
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
