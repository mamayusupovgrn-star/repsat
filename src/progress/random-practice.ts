import { POOL_TOPICS } from "../data/pool";
import type { QuestionInfo, SectionType } from "../data/schemas/question-schema";
import { loadTopicAnswers } from "./topic-answers";

/** Every practice question of a section */
export const poolOf = (section: SectionType): QuestionInfo[] =>
  POOL_TOPICS.filter((topic) => topic.section === section).flatMap(({ questions }) => questions);

/** The ones without an answer yet */
export function notDone(section: SectionType): QuestionInfo[] {
  const answers = loadTopicAnswers();
  return poolOf(section).filter(({ id }) => !answers[id]);
}

export const anyOf = <T>(list: T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

const first = new Map<SectionType, string>();

/** The question random practice opens with. The same one from the moment its text is downloaded until the page has opened. */
export function firstRandom(section: SectionType): QuestionInfo {
  const left = notDone(section);
  const from = left.length > 0 ? left : poolOf(section);
  const question = from.find(({ id }) => id === first.get(section)) ?? anyOf(from)!;
  first.set(section, question.id);
  return question;
}

export const firstOpened = (section: SectionType): void => void first.delete(section);
