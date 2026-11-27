import type { QuestionBank, RunType } from "../schemas/question-schema";
import miniRunRaw from "./mini-run.json";
import rwModuleRaw from "./rw-module-1.json";
import mathModuleRaw from "./math-module-1.json";

const QUESTION_BANKS: Record<RunType, QuestionBank> = {
  intro: miniRunRaw as QuestionBank,
  rw: rwModuleRaw as QuestionBank,
  math: mathModuleRaw as QuestionBank,
};

export function getQuestionBank(runType: RunType): QuestionBank {
  return QUESTION_BANKS[runType];
}
