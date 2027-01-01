import { lessonName } from "../config/pages";
import { POOL_TOPICS, type PoolTopic, skillOf } from "../data/pool";
import type { SectionType } from "../data/schemas/question-schema";
import { toIsoDay } from "./dates";
import { accuracyTone, type DomainStat, type GradedAnswer, statsOf, tally, topicLink } from "./stats";
import type { SavedTopicAnswers } from "./topic-answers";

/** With fewer answers than this, a percentage says little about a skill */
export const MIN_ANSWERS = 5;

/** The answers to a skill's questions, in practice and in every test */
export function tallySkill({ slug }: PoolTopic, graded: GradedAnswer[]) {
  return tally(graded.filter(({ questionId }) => skillOf(questionId) === slug));
}

export interface WeakSpot {
  name: string;
  to: string;
  correct: number;
  attempted: number;
  accuracy: number;
}

const isWeak = ({ attempted, accuracy }: Pick<WeakSpot, "attempted" | "accuracy">) => attempted >= MIN_ANSWERS && accuracyTone(accuracy) !== "high";

function measuredSkills(graded: GradedAnswer[]) {
  return POOL_TOPICS.flatMap((topic) => {
    const { attempted, correct } = tallySkill(topic, graded);
    return attempted >= MIN_ANSWERS ? [{ topic, attempted, correct, accuracy: Math.round((correct / attempted) * 100) }] : [];
  }).sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
}

const weakTopics = (graded: GradedAnswer[]): DomainStat[] => statsOf(graded).filter(isWeak);

/** The skills under 80%, the weakest first. While none is known, the topics: a module asks little about each skill. */
export function weakSpots(graded: GradedAnswer[]): { of: "skills" | "topics"; measured: boolean; spots: WeakSpot[] } {
  const skills = measuredSkills(graded);
  const weak = skills.filter(isWeak);
  const topics = weak.length > 0 ? [] : weakTopics(graded);
  if (topics.length > 0) {
    return { of: "topics", measured: true, spots: topics.map(({ domain, ...stat }) => ({ ...stat, name: domain, to: topicLink(domain) })) };
  }
  return {
    of: "skills",
    measured: skills.length > 0 || statsOf(graded).some(({ attempted }) => attempted >= MIN_ANSWERS),
    spots: weak.map(({ topic, ...stat }) => ({ ...stat, name: lessonName(topic), to: `/practice/topic/${topic.slug}` })),
  };
}

/** Whether there are enough answers in a section to tell what is weak in it */
export const isMeasured = (graded: GradedAnswer[], section: SectionType) => statsOf(graded).some((stat) => stat.section === section && stat.attempted >= MIN_ANSWERS);

/** So many of the weakest skills take turns, or the very weakest one would take every day for weeks */
const TAKING_TURNS = 3;

/**
 * The skill to practice next: of the weakest with questions left, the one practiced longest ago. A single weak one
 * takes turns with the next lowest of its section. Every other time it is a skill too little is known about, or most of
 * them would never come up. While no skill is known, the one missed most in the weakest topic.
 */
export function skillToPractice(graded: GradedAnswer[], answers: SavedTopicAnswers): PoolTopic | undefined {
  const hasLeft = ({ questions }: PoolTopic) => questions.some(({ id }) => !answers[id]);
  const skills = measuredSkills(graded).filter(({ topic }) => hasLeft(topic));
  const weak = skills.filter(isWeak);
  if (weak.length > 0) {
    const { section } = weak[0].topic;
    const days = POOL_TOPICS.filter((topic) => topic.section === section).flatMap(({ questions }) => {
      const given = questions.flatMap(({ id }) => (answers[id] ? [toIsoDay(new Date(answers[id].at))] : [])).sort();
      return given.length > 0 ? [{ first: given[0], last: given.at(-1)! }] : [];
    });
    const last = (key: "first" | "last") => days.map((day) => day[key]).sort().at(-1) ?? "";
    const [unknown] = POOL_TOPICS.filter((topic) => topic.section === section && hasLeft(topic))
      .map((topic) => ({ topic, ...tallySkill(topic, graded) }))
      .filter(({ attempted }) => attempted < MIN_ANSWERS)
      .sort((a, b) => b.attempted - b.correct - (a.attempted - a.correct) || a.attempted - b.attempted);
    // The last time, a skill that had been practiced before went on
    if (unknown && last("first") < last("last")) return unknown.topic;
    const turns = weak.length > 1 ? weak.slice(0, TAKING_TURNS) : skills.filter(({ topic }) => topic.section === weak[0].topic.section).slice(0, 2);
    const lastAt = ({ questions }: PoolTopic) => Math.max(0, ...questions.map(({ id }) => answers[id]?.at ?? 0));
    return turns.map(({ topic }) => ({ topic, at: lastAt(topic) })).sort((a, b) => a.at - b.at)[0].topic;
  }
  for (const { domain } of weakTopics(graded)) {
    const [most] = POOL_TOPICS.filter((topic) => topic.domain === domain && hasLeft(topic))
      .map((topic) => ({ topic, ...tallySkill(topic, graded) }))
      .sort((a, b) => b.attempted - b.correct - (a.attempted - a.correct) || a.attempted - b.attempted);
    if (most) return most.topic;
  }
  return undefined;
}
