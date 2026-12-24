import { parts, sets, topics } from "./question-index";
import type { Question, QuestionInfo } from "./schemas/question-schema";

type Part = (typeof parts)[number];

const infoById = new Map<string, QuestionInfo>();
const partOf = new Map<string, Part>();
const inOrder = [...topics, ...Object.values(sets)].flatMap((group) => group.questions);
let at = 0;
for (const part of parts) {
  for (const info of inOrder.slice(at, (at += part.count))) {
    infoById.set(info.id, info);
    partOf.set(info.id, part);
  }
}

const loaded = new Map<string, Question>();
const loading = new Map<Part, Promise<void>>();

function loadPart(part: Part): Promise<void> {
  let wait = loading.get(part);
  if (!wait) {
    wait = part.load().then(
      ({ default: questions }) => questions.forEach((question) => loaded.set(question.id, question)),
      (error) => {
        loading.delete(part); // the next page asks again
        throw error;
      },
    );
    loading.set(part, wait);
  }
  return wait;
}

/** Downloads the text of these questions. Returns undefined when it is all here already, so a page needn't wait. */
export function loadQuestions(ids: string[]): Promise<unknown> | undefined {
  const missing = new Set(ids.filter((id) => !loaded.has(id)).flatMap((id) => partOf.get(id) ?? []));
  return missing.size > 0 ? Promise.all([...missing].map(loadPart)) : undefined;
}

/** A question's topic, level and answer: known for every question, without downloading its text */
export const findQuestionInfo = (id: string): QuestionInfo | undefined => infoById.get(id);

/** A whole question, once its text is here (src/page-questions.ts loads it before a page opens) */
export const findQuestion = (id: string): Question | undefined => loaded.get(id);

/** The whole questions, in the same order. Their text must be here by now. */
export function textOf(questions: QuestionInfo[]): Question[] {
  return questions.map(({ id }) => {
    const question = loaded.get(id);
    if (!question) throw new Error(`Question ${id} isn't loaded`);
    return question;
  });
}
