import { sets } from "../question-index";
import type {
  BankInfo,
  DifficultyLevel,
  QuestionBank,
  QuestionInfo,
  RunType,
  SectionType,
} from "../schemas/question-schema";
import { POOL_TOPICS } from "../pool";
import { findQuestion, findQuestionInfo, textOf } from "../question-store";
import { inTestOrder } from "../test-order";
import { practiceTestBank, savedTestBank } from "../../practice-test/store";
import type { ActiveRunState, CompletedRunRecord } from "../../storage/storage-schema";

export { findQuestion, findQuestionInfo };

export type ModuleNumber = 1 | 2 | 3;

export const MODULE_NUMBERS: readonly ModuleNumber[] = [1, 2, 3];

const INTRO_BANK = sets["mini-run"];

/** The questions of a test in the order its file or its skills give, which every test had until 28 December 2026 */
const firstOrder = new WeakMap<BankInfo, QuestionInfo[]>();

function ordered(bank: BankInfo): BankInfo {
  const result = { ...bank, questions: inTestOrder(bank.questions) };
  firstOrder.set(result, bank.questions);
  return result;
}

const RW_MODULES: Record<ModuleNumber, BankInfo> = {
  1: ordered(sets["rw-module-1"]),
  2: ordered(sets["rw-module-2"]),
  3: ordered(sets["rw-module-3"]),
};

const MATH_MODULES: Record<ModuleNumber, BankInfo> = {
  1: ordered(sets["math-module-1"]),
  2: ordered(sets["math-module-2"]),
  3: ordered(sets["math-module-3"]),
};

export function resolveModuleNumber(
  param: string | number | null | undefined,
): ModuleNumber {
  if (param === 2 || param === "2") return 2;
  if (param === 3 || param === "3") return 3;
  return 1;
}

export type TestLength = "short" | "module";

export const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = ["easy", "medium", "hard"];

/** Questions and seconds per test; a short test keeps a module's pace per question */
export const TEST_SIZES: Record<SectionType, Record<TestLength, { questions: number; seconds: number }>> = {
  rw: { short: { questions: 10, seconds: 720 }, module: { questions: 27, seconds: 1920 } },
  math: { short: { questions: 10, seconds: 960 }, module: { questions: 22, seconds: 2100 } },
};

const SECTION_NAMES: Record<SectionType, string> = { rw: "Reading & Writing", math: "Math" };

/**
 * One difficulty's pool questions, taken round-robin across topics so every test spreads across skills.
 * It stops at the topic with the fewest: the extra questions of the others would make tests of one skill.
 */
function levelQuestions(section: SectionType, level: DifficultyLevel): QuestionInfo[] {
  const perTopic = POOL_TOPICS.filter((t) => t.section === section).map((t) =>
    t.questions.filter((q) => q.difficulty === level),
  );
  const rounds = Math.min(...perTopic.map((qs) => qs.length));
  return Array.from({ length: rounds }, (_, i) => perTopic.map((qs) => qs[i])).flat();
}

/** How many tests of this length one difficulty can fill */
export function buildTestCount(section: SectionType, length: TestLength, level: DifficultyLevel = "easy"): number {
  return Math.floor(levelQuestions(section, level).length / TEST_SIZES[section][length].questions);
}

/** A build id is <level>-<length>-<n>, e.g. hard-short-3; null when it names no test */
export function parseBuildId(section: SectionType, build: string | null | undefined) {
  const match = /^(easy|medium|hard)-(short|module)-(\d+)$/.exec(build ?? "");
  if (!match) return null;
  const [, level, length, n] = match as unknown as [string, DifficultyLevel, TestLength, string];
  const number = Number(n);
  return number >= 1 && number <= buildTestCount(section, length, level) ? { level, length, number } : null;
}

const builtBanks = new Map<string, BankInfo>();

function builtBank(section: SectionType, build: string): BankInfo | null {
  const key = `${section}:${build}`;
  const cached = builtBanks.get(key);
  if (cached) return cached;
  const spec = parseBuildId(section, build);
  if (!spec) return null;
  const { questions, seconds } = TEST_SIZES[section][spec.length];
  const level = spec.level[0].toUpperCase() + spec.level.slice(1);
  const bank = ordered({
    bankId: section,
    version: "built-1",
    title: `${SECTION_NAMES[section]} · ${level} · ${spec.length === "short" ? "Short" : "Module"} ${spec.number}`,
    defaultDurationSeconds: seconds,
    questions: levelQuestions(section, spec.level).slice((spec.number - 1) * questions, spec.number * questions),
  });
  builtBanks.set(key, bank);
  return bank;
}

/** A test's name, time and questions, without their text */
export function getBankInfo(
  runType: RunType,
  moduleNumber?: string | number | null,
  build?: string | null,
): BankInfo {
  if (runType === "intro") return INTRO_BANK;
  const practice = build?.startsWith("pt-") ? practiceTestBank(runType, build) : null;
  if (practice) return practice;
  const built = build ? builtBank(runType, build) : null;
  if (built) return built;
  const resolved = resolveModuleNumber(moduleNumber);
  return runType === "rw" ? RW_MODULES[resolved] : MATH_MODULES[resolved];
}

/** Where an unfinished test goes on. A run saved before it remembered its question knows only a number in the first order. */
export function runPlace(run: Pick<ActiveRunState, "runType" | "moduleNumber" | "build" | "currentIndex" | "currentQuestionId">): number {
  const bank = getBankInfo(run.runType, run.moduleNumber, run.build);
  const id = run.currentQuestionId ?? firstOrder.get(bank)?.[run.currentIndex]?.id;
  const place = bank.questions.findIndex((q) => q.id === id);
  return place < 0 ? Math.min(run.currentIndex, bank.questions.length - 1) : place;
}

const fullBanks = new WeakMap<BankInfo, QuestionBank>();

/** The same test with the text of its questions, which must be loaded by now */
export function withText(info: BankInfo): QuestionBank {
  let bank = fullBanks.get(info);
  if (!bank) {
    bank = { ...info, questions: textOf(info.questions) };
    fullBanks.set(info, bank);
  }
  return bank;
}

export function getQuestionBank(runType: RunType, moduleNumber: number = 1, build?: string | null): QuestionBank {
  return withText(getBankInfo(runType, moduleNumber, build));
}

/** The test a saved run was taken on */
export function savedRunBank(record: CompletedRunRecord): BankInfo {
  const practice = record.build?.startsWith("pt-") ? savedTestBank(record) : null;
  if (practice) return practice;
  const bank = getBankInfo(record.runType, record.moduleNumber, record.build);
  // Some questions may have been swapped since: put back the ones that the run was taken with
  const swapped = Object.keys(record.submittedAnswers)
    .filter((id) => !bank.questions.some((q) => q.id === id))
    .flatMap((id) => findQuestionInfo(id) ?? []);
  if (swapped.length === 0) return bank;
  if (!record.build) {
    // The number in a replaced module question's id is its place in the module's file, e.g. RW1-03
    const old = new Map(swapped.map((q) => [Number(q.id.split("-")[1]), q]));
    const questions = firstOrder.get(bank)!.map((q, i) => (q.id in record.submittedAnswers ? q : (old.get(i + 1) ?? q)));
    return { ...bank, questions: inTestOrder(questions) };
  }
  const questions = bank.questions.map((q) => {
    if (q.id in record.submittedAnswers) return q;
    const topic = POOL_TOPICS.find((t) => t.questions.includes(q));
    const at = swapped.findIndex((old) => topic?.questions.includes(old));
    return at < 0 ? q : swapped.splice(at, 1)[0];
  });
  return { ...bank, questions };
}

export function moduleRunUrl(
  runType: RunType,
  timingMode: "timed" | "untimed",
  moduleNumber: number = 1,
  build?: string | null,
): string {
  if (runType === "intro") return "/run/intro";
  const resolved = resolveModuleNumber(moduleNumber);
  const base = `/run/${runType}?mode=${timingMode}`;
  if (build) return `${base}&build=${build}`;
  return resolved === 1 ? base : `${base}&module=${resolved}`;
}

export function getAllSectionQuestions(section: SectionType): QuestionInfo[] {
  const modules = section === "rw" ? RW_MODULES : MATH_MODULES;
  return MODULE_NUMBERS.flatMap((n) => modules[n].questions);
}
