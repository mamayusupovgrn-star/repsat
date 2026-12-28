import { POOL_TOPICS, type PoolTopic } from "../data/pool";
import { accuracyTone, type DomainStat, type GradedAnswer, statsOf, tally, topicLink } from "./stats";
import type { SavedTopicAnswers } from "./topic-answers";

/** With fewer answers than this, a percentage says little about a skill */
export const MIN_ANSWERS = 5;

/** The answers to a skill's own questions. A module's questions belong to a topic, but to no skill. */
export function tallySkill(topic: PoolTopic, graded: GradedAnswer[]) {
  const ids = new Set(topic.questions.map(({ id }) => id));
  return tally(graded.filter(({ questionId }) => ids.has(questionId)));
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

/** The skills under 80%, the weakest first. For a student with only modules, their topics. */
export function weakSpots(graded: GradedAnswer[]): { of: "skills" | "topics"; measured: boolean; spots: WeakSpot[] } {
  const skills = measuredSkills(graded);
  const topics = skills.length > 0 ? [] : weakTopics(graded);
  if (topics.length > 0) {
    return { of: "topics", measured: true, spots: topics.map(({ domain, ...stat }) => ({ ...stat, name: domain, to: topicLink(domain) })) };
  }
  return {
    of: "skills",
    measured: skills.length > 0 || statsOf(graded).some(({ attempted }) => attempted >= MIN_ANSWERS),
    spots: skills.filter(isWeak).map(({ topic, ...stat }) => ({ ...stat, name: topic.skill, to: `/practice/topic/${topic.slug}` })),
  };
}

/** The skill to practice next: the weakest with questions left, or the least practiced one of the weakest topic */
export function skillToPractice(graded: GradedAnswer[], answers: SavedTopicAnswers): PoolTopic | undefined {
  const hasLeft = ({ questions }: PoolTopic) => questions.some(({ id }) => !answers[id]);
  const weakest = measuredSkills(graded).find((skill) => isWeak(skill) && hasLeft(skill.topic));
  if (weakest) return weakest.topic;
  for (const { domain } of weakTopics(graded)) {
    const [least] = POOL_TOPICS.filter((topic) => topic.domain === domain && hasLeft(topic))
      .map((topic) => ({ topic, attempted: tallySkill(topic, graded).attempted }))
      .sort((a, b) => a.attempted - b.attempted);
    if (least) return least.topic;
  }
  return undefined;
}
