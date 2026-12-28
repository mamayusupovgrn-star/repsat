import { POOL_TOPICS } from "../data/pool";
import { currentPracticeTest } from "../practice-test/store";
import { loadTestDate } from "../storage/storage-service";
import { ACTIVE_RUN_STORAGE_KEY } from "../storage/storage-schema";
import { toIsoDay } from "./dates";
import { loadSatDays, satMoment } from "./sat-days";
import { lastGiven, loadTopicAnswers, nextLeft, type SavedTopicAnswers } from "./topic-answers";

/** The topics with answers and questions left, the one practiced last first */
export function startedTopics(answers: SavedTopicAnswers) {
  return POOL_TOPICS.flatMap(({ slug, skill, questions }) => {
    const saved = questions.map(({ id }) => answers[id]);
    const given = saved.filter(Boolean);
    const next = nextLeft(saved.map(Boolean), lastGiven(saved));
    if (given.length === 0 || next === undefined) return [];
    return [{ slug, skill, next, done: given.length, total: questions.length, at: Math.max(...given.map(({ at }) => at)) }];
  }).sort((a, b) => b.at - a.at);
}

/** The topic the homepage goes on with. None while a test is open or the SAT is here: Today has what comes first then. */
export function topicToContinue() {
  const testDate = loadTestDate();
  if (localStorage.getItem(ACTIVE_RUN_STORAGE_KEY) !== null || currentPracticeTest()) return undefined;
  if (satMoment(testDate, toIsoDay(new Date())) && !loadSatDays(testDate).over) return undefined;
  return startedTopics(loadTopicAnswers()).at(0);
}
