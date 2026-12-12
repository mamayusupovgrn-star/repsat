import type {
  Question,
  QuestionBank,
  RunType,
  SectionType,
} from "../schemas/question-schema";
import { POOL_TOPICS } from "../pool";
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

export function getQuestionBank(
  runType: RunType,
  moduleNumber: number = 1,
): QuestionBank {
  if (runType === "intro") return INTRO_BANK;
  const resolved = resolveModuleNumber(moduleNumber);
  return runType === "rw" ? RW_MODULES[resolved] : MATH_MODULES[resolved];
}

export function moduleRunUrl(
  runType: RunType,
  timingMode: "timed" | "untimed",
  moduleNumber: number = 1,
): string {
  if (runType === "intro") return "/run/intro";
  const resolved = resolveModuleNumber(moduleNumber);
  const base = `/run/${runType}?mode=${timingMode}`;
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
