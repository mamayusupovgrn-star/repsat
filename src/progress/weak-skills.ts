import { POOL_TOPICS, type PoolTopic, skillOf } from "../data/pool";
import type { SectionType } from "../data/schemas/question-schema";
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
    spots: weak.map(({ topic, ...stat }) => ({ ...stat, name: topic.skill, to: `/practice/topic/${topic.slug}` })),
  };
}

/** Whether there are enough answers in a section to tell what is weak in it */
export const isMeasured = (graded: GradedAnswer[], section: SectionType) => statsOf(graded).some((stat) => stat.section === section && stat.attempted >= MIN_ANSWERS);

/** The skill to practice next: the weakest with questions left, or the one missed most in the weakest topic */
export function skillToPractice(graded: GradedAnswer[], answers: SavedTopicAnswers): PoolTopic | undefined {
  const hasLeft = ({ questions }: PoolTopic) => questions.some(({ id }) => !answers[id]);
  const weakest = measuredSkills(graded).find((skill) => isWeak(skill) && hasLeft(skill.topic));
  if (weakest) return weakest.topic;
  for (const { domain } of weakTopics(graded)) {
    const [most] = POOL_TOPICS.filter((topic) => topic.domain === domain && hasLeft(topic))
      .map((topic) => ({ topic, ...tallySkill(topic, graded) }))
      .sort((a, b) => b.attempted - b.correct - (a.attempted - a.correct) || a.attempted - b.attempted);
    if (most) return most.topic;
  }
  return undefined;
}
