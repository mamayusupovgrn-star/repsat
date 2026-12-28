import type { BankInfo, SectionType } from "../data/schemas/question-schema";
import { loadDailyAttempts } from "../progress/daily";
import { loadTopicAnswers } from "../progress/topic-answers";
import { LEARNED_STORAGE_KEY, MISTAKES_STORAGE_KEY, PRACTICE_TESTS_STORAGE_KEY, type CompletedRunRecord, type TimingMode } from "../storage/storage-schema";
import { loadRunHistory } from "../storage/storage-service";
import {
  MODULE_SPEC,
  type ModuleStage,
  type Route,
  type SectionEstimate,
  estimateSection,
  pickModule,
  poolQuestion,
  routeFor,
} from "./assemble";

export type ModuleKey = `${SectionType}-${ModuleStage}`;

export interface PracticeTestModule {
  questionIds: string[];
  /** Set on Module 2: which version Module 1 earned */
  route?: Route;
  /** Set once the module is submitted */
  answers?: Record<string, string | null>;
  /** The saved run, for its answer review */
  runId?: string;
}

export interface PracticeTest {
  id: string;
  sections: SectionType[];
  timingMode: TimingMode;
  startedAtEpochMs: number;
  modules: Partial<Record<ModuleKey, PracticeTestModule>>;
  /** When the break between sections began; the break screen counts down from here */
  breakStartedAtEpochMs?: number;
  completedAtEpochMs?: number;
}

const MAX_SAVED_TESTS = 20;

export const SECTION_NAMES: Record<SectionType, string> = { rw: "Reading and Writing", math: "Math" };

export const testName = ({ sections }: Pick<PracticeTest, "sections">): string =>
  sections.length === 2 ? "Full practice test" : `Practice test · ${SECTION_NAMES[sections[0]]}`;

/** Run ids for the two modules: /run/<section>?build=pt-1 */
export const moduleBuild = (stage: ModuleStage) => `pt-${stage}`;

export function loadPracticeTests(): PracticeTest[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PRACTICE_TESTS_STORAGE_KEY) ?? "[]");
    return Array.isArray(raw)
      ? raw.filter(
          (t): t is PracticeTest =>
            typeof t === "object" && t !== null && typeof t.id === "string" && Array.isArray(t.sections) && typeof t.modules === "object",
        )
      : [];
  } catch {
    return [];
  }
}

function saveTests(tests: PracticeTest[]): void {
  try {
    localStorage.setItem(PRACTICE_TESTS_STORAGE_KEY, JSON.stringify(tests.slice(0, MAX_SAVED_TESTS)));
  } catch {
    // Storage full or blocked: the test still runs, it just won't survive a reload
  }
}

/** The unfinished test, if any; only one runs at a time */
export function currentPracticeTest(): PracticeTest | null {
  return loadPracticeTests().find((t) => t.completedAtEpochMs === undefined) ?? null;
}

function saveCurrent(test: PracticeTest): void {
  saveTests([test, ...loadPracticeTests().filter((t) => t.id !== test.id)]);
}

/**
 * Every question this student has met: in a test, a topic, a daily question or their mistakes, learned ones too.
 * The one met longest ago is first.
 */
function seenQuestionIds(): Set<string> {
  const lastMet = new Map<string, number>();
  const meet = (id: string, at: number) => lastMet.set(id, Math.max(at || 0, lastMet.get(id) ?? 0));
  // Read directly: importing the mistakes module would loop back to the question index through its stats
  for (const key of [MISTAKES_STORAGE_KEY, LEARNED_STORAGE_KEY]) {
    try {
      const list = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, string | { addedOn?: string; reviewedOn?: string } | null> | null;
      // A learned one has just its day
      for (const [id, entry] of Object.entries(list ?? {})) {
        meet(id, Date.parse(typeof entry === "string" ? entry : (entry?.reviewedOn ?? entry?.addedOn ?? "")));
      }
    } catch {
      // A broken list just means nothing is skipped for it
    }
  }
  Object.entries(loadTopicAnswers()).forEach(([id, { at }]) => meet(id, at));
  Object.entries(loadDailyAttempts()).forEach(([day, { questionId }]) => meet(questionId, Date.parse(day)));
  for (const run of loadRunHistory().runs) Object.keys(run.submittedAnswers).forEach((id) => meet(id, run.completedAtEpochMs));
  for (const test of loadPracticeTests()) {
    Object.values(test.modules).forEach((m) => m?.questionIds.forEach((id) => meet(id, test.completedAtEpochMs ?? test.startedAtEpochMs)));
  }
  return new Set([...lastMet].sort(([, a], [, b]) => a - b).map(([id]) => id));
}

/** The modules in the order they're taken */
export function moduleOrder(test: Pick<PracticeTest, "sections">): ModuleKey[] {
  return test.sections.flatMap((s) => [`${s}-1`, `${s}-2`] as ModuleKey[]);
}

export type NextStep =
  | { kind: "module"; section: SectionType; stage: ModuleStage }
  | { kind: "break"; endsAtEpochMs: number; section: SectionType }
  | { kind: "done" };

export function nextStep(test: PracticeTest, now: number): NextStep {
  const key = moduleOrder(test).find((k) => !test.modules[k]?.answers);
  if (!key) return { kind: "done" };
  const [section, stageText] = key.split("-") as [SectionType, string];
  const stage = Number(stageText) as ModuleStage;
  const breakEnds = (test.breakStartedAtEpochMs ?? 0) + 10 * 60_000;
  if (stage === 1 && test.breakStartedAtEpochMs !== undefined && section !== test.sections[0] && now < breakEnds) {
    return { kind: "break", endsAtEpochMs: breakEnds, section };
  }
  return { kind: "module", section, stage };
}

/** Starts a new test, replacing any unfinished one */
export function startPracticeTest(sections: SectionType[], timingMode: TimingMode, now = Date.now()): PracticeTest {
  const seen = seenQuestionIds();
  const test: PracticeTest = {
    id: `pt-${now}-${Math.random().toString(36).slice(2, 8)}`,
    sections,
    timingMode,
    startedAtEpochMs: now,
    modules: { [`${sections[0]}-1`]: { questionIds: pickModule(sections[0], "first", seen) } },
  };
  saveTests([test, ...loadPracticeTests().filter((t) => t.completedAtEpochMs !== undefined)]);
  return test;
}

/** Saves a submitted module and prepares what comes next: Module 2 by route, the next section, or the end */
export function recordPracticeModule(
  section: SectionType,
  stage: ModuleStage,
  answers: Record<string, string | null>,
  now = Date.now(),
  runId?: string,
): PracticeTest | null {
  const test = currentPracticeTest();
  const module = test?.modules[`${section}-${stage}`];
  if (!test || !module || module.answers) return test;
  module.answers = answers;
  if (runId) module.runId = runId;

  const seen = seenQuestionIds();
  if (stage === 1) {
    const route = routeFor(module.questionIds, answers);
    test.modules[`${section}-2`] = {
      route,
      questionIds: pickModule(section, route, seen, new Set(module.questionIds)),
    };
  } else {
    const next = test.sections[test.sections.indexOf(section) + 1];
    if (next) {
      test.modules[`${next}-1`] = { questionIds: pickModule(next, "first", seen) };
      test.breakStartedAtEpochMs = now;
    } else {
      test.completedAtEpochMs = now;
    }
  }
  saveCurrent(test);
  return test;
}

/** Ends the break early */
export function skipPracticeBreak(now = Date.now()): void {
  const test = currentPracticeTest();
  if (!test) return;
  test.breakStartedAtEpochMs = now - 10 * 60_000;
  saveCurrent(test);
}

export function discardPracticeTest(): void {
  saveTests(loadPracticeTests().filter((t) => t.completedAtEpochMs !== undefined));
}

const bankCache = new Map<string, BankInfo>();

function moduleBank(testId: string, section: SectionType, stage: ModuleStage, questionIds: string[]): BankInfo {
  const key = `${testId}:${section}-${stage}`;
  let bank = bankCache.get(key);
  if (!bank) {
    bank = {
      bankId: section,
      version: "practice-test-1",
      title: `Practice test · ${SECTION_NAMES[section]} · Module ${stage}`,
      defaultDurationSeconds: MODULE_SPEC[section].seconds,
      questions: questionIds.map((id) => poolQuestion(id)).filter((q) => q !== undefined),
    };
    bankCache.set(key, bank);
  }
  return bank;
}

/** The current test's module as a question bank for the run page, or null if the test has no such module */
export function practiceTestBank(section: SectionType, build: string): BankInfo | null {
  const stage = build === "pt-1" ? 1 : build === "pt-2" ? 2 : null;
  const test = currentPracticeTest();
  const module = stage && test?.modules[`${section}-${stage}`];
  return stage && test && module ? moduleBank(test.id, section, stage, module.questionIds) : null;
}

/** The module of a practice test that a saved run was, also once that test has ended */
export function savedTestBank(record: CompletedRunRecord): BankInfo | null {
  if (record.runType === "intro") return null;
  // The test keeps the order of its questions. Once it is gone (only the newest are kept), the run still has the questions
  const module = loadPracticeTests()
    .flatMap((test) => Object.values(test.modules))
    .find((m) => m.runId === record.runId);
  return moduleBank(record.runId, record.runType, record.build === "pt-2" ? 2 : 1, module?.questionIds ?? Object.keys(record.submittedAnswers));
}

export interface PracticeTestResult {
  sections: Array<SectionEstimate & { section: SectionType }>;
  /** Only when both sections were taken */
  total: { score: number; low: number; high: number } | null;
}

/** Score ranges for a finished test; both modules of a section count together */
export function practiceTestResult(test: PracticeTest): PracticeTestResult {
  const sections = test.sections.map((section) => {
    const first = test.modules[`${section}-1`];
    const second = test.modules[`${section}-2`];
    const ids = [...(first?.questionIds ?? []), ...(second?.questionIds ?? [])];
    return { section, ...estimateSection(section, ids, { ...first?.answers, ...second?.answers }, second?.route ?? "easier") };
  });
  // The section ranges added up, so the total always matches what's shown beside it
  const total =
    sections.length === 2
      ? { score: sections[0].score + sections[1].score, low: sections[0].low + sections[1].low, high: sections[0].high + sections[1].high }
      : null;
  return { sections, total };
}
