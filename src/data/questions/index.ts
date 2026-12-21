import type {
  DifficultyLevel,
  Question,
  QuestionBank,
  RunType,
  SectionType,
} from "../schemas/question-schema";
import { POOL_TOPICS } from "../pool";
import { practiceTestBank } from "../../practice-test/store";
import miniRunRaw from "./mini-run.json";
import rwModule1Raw from "./rw-module-1.json";
import rwModule2Raw from "./rw-module-2.json";
import rwModule3Raw from "./rw-module-3.json";
import mathModule1Raw from "./math-module-1.json";
import mathModule2Raw from "./math-module-2.json";
import mathModule3Raw from "./math-module-3.json";

export type ModuleNumber = 1 | 2 | 3;

export const MODULE_NUMBERS: readonly ModuleNumber[] = [1, 2, 3];

const INTRO_BANK = miniRunRaw as QuestionBank;

const RW_MODULES: Record<ModuleNumber, QuestionBank> = {
  1: rwModule1Raw as QuestionBank,
  2: rwModule2Raw as QuestionBank,
  3: rwModule3Raw as QuestionBank,
};

const MATH_MODULES: Record<ModuleNumber, QuestionBank> = {
  1: mathModule1Raw as QuestionBank,
  2: mathModule2Raw as QuestionBank,
  3: mathModule3Raw as QuestionBank,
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

/** One difficulty's pool questions, taken round-robin across topics so every test spreads across skills */
function levelQuestions(section: SectionType, level: DifficultyLevel): Question[] {
  const perTopic = POOL_TOPICS.filter((t) => t.section === section).map((t) =>
    t.questions.filter((q) => q.difficulty === level),
  );
  const longest = Math.max(0, ...perTopic.map((qs) => qs.length));
  return Array.from({ length: longest }, (_, i) => perTopic.flatMap((qs) => qs[i] ?? [])).flat();
}

/** How many tests of this length one difficulty can fill (the levels are the same size) */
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

const builtBanks = new Map<string, QuestionBank>();

function builtBank(section: SectionType, build: string): QuestionBank | null {
  const key = `${section}:${build}`;
  const cached = builtBanks.get(key);
  if (cached) return cached;
  const spec = parseBuildId(section, build);
  if (!spec) return null;
  const { questions, seconds } = TEST_SIZES[section][spec.length];
  const level = spec.level[0].toUpperCase() + spec.level.slice(1);
  const bank: QuestionBank = {
    bankId: section,
    version: "built-1",
    title: `${SECTION_NAMES[section]} · ${level} · ${spec.length === "short" ? "Short" : "Module"} ${spec.number}`,
    defaultDurationSeconds: seconds,
    questions: levelQuestions(section, spec.level).slice((spec.number - 1) * questions, spec.number * questions),
  };
  builtBanks.set(key, bank);
  return bank;
}

export function getQuestionBank(
  runType: RunType,
  moduleNumber: number = 1,
  build?: string | null,
): QuestionBank {
  if (runType === "intro") return INTRO_BANK;
  const practice = build?.startsWith("pt-") ? practiceTestBank(runType, build) : null;
  if (practice) return practice;
  const built = build ? builtBank(runType, build) : null;
  if (built) return built;
  const resolved = resolveModuleNumber(moduleNumber);
  return runType === "rw" ? RW_MODULES[resolved] : MATH_MODULES[resolved];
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

export function getAllSectionQuestions(section: SectionType): Question[] {
  const modules = section === "rw" ? RW_MODULES : MATH_MODULES;
  return MODULE_NUMBERS.flatMap((n) => modules[n].questions);
}

/** Looks a question up by id across every bank and the topic pool */
export function findQuestion(id: string): Question | undefined {
  const allBanks: QuestionBank[] = [
    ...MODULE_NUMBERS.map((n) => RW_MODULES[n]),
    ...MODULE_NUMBERS.map((n) => MATH_MODULES[n]),
    INTRO_BANK,
  ];
  for (const bank of [...allBanks, ...POOL_TOPICS]) {
    const question = bank.questions.find((q) => q.id === id);
    if (question) return question;
  }
  return undefined;
}
