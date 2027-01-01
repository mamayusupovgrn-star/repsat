import { POOL_TOPICS, type PoolTopic } from "../data/pool";
import { getBankInfo, moduleRunUrl } from "../data/questions";
import type { QuestionInfo, SectionType } from "../data/schemas/question-schema";
import { MODULE_SPEC } from "../practice-test/assemble";
import { loadPracticeTests, moduleOrder, SECTION_NAMES, seenQuestionIds, testName } from "../practice-test/store";
import type { CompletedRunRecord } from "../storage/storage-schema";
import { loadActiveRun, loadRunHistory, loadTestDate } from "../storage/storage-service";
import { loadDailyAttempts } from "./daily";
import { loadDailyAnswers } from "./daily-answers";
import { dailyQuestion } from "./daily-question";
import { toIsoDay } from "./dates";
import { dayShare, loadMistakes, missReturns, todaysReviews } from "./mistakes";
import { nextSet, nextUp } from "./next-test";
import { isResting } from "./sat-days";
import { gradeAll } from "./stats";
import { isTaken, listTests, testResult } from "./test-list";
import { isFullTestTime, isLastDays, testToAsk } from "./test-days";
import { answerTimes, lastGiven, loadTopicAnswers, nextLeft, type SavedTopicAnswers } from "./topic-answers";
import { otherSection, suggestSection } from "./today";
import { isMeasured, skillToPractice, tallySkill } from "./weak-skills";
import { startSection, wants } from "./welcome";
import { WORDS_A_DAY, wordsToday } from "./words";

export interface PlanStep {
  key: "test" | "daily" | "mistakes" | "skill" | "words";
  title: string;
  /** How far it is, in a word or two */
  side: string;
  /** Questions, or words */
  done: number;
  total: number;
  to?: string;
  /** A test, which may need to ask about an unfinished one first */
  run?: string;
  /** A test left in the middle */
  underway?: boolean;
}

/** A test to take, for a day with more time */
export interface MoreToDo {
  title: string;
  time: string;
  to?: string;
  run?: string;
}

export const isDone = ({ done, total }: PlanStep) => done >= total;

/** All of today's questions and words together */
export const planTotals = (steps: PlanStep[]) => ({
  done: steps.reduce((sum, step) => sum + Math.min(step.done, step.total), 0),
  total: steps.reduce((sum, step) => sum + step.total, 0),
});

const questions = (count: number) => `${count} ${count === 1 ? "question" : "questions"}`;
const sideOf = (done: number, total: number, finished: string) => (done === 0 ? questions(total) : done < total ? `${done} of ${total}` : finished);

/** The skill questions answered on a day, whichever the skill */
function practicedOn(day: string) {
  const times = answerTimes();
  return POOL_TOPICS.flatMap((topic) => {
    const given = topic.questions.flatMap(({ id }) => (times[id] ?? []).filter((at) => toIsoDay(new Date(at)) === day));
    return given.length > 0 ? [{ topic, count: given.length, last: Math.max(...given) }] : [];
  }).sort((a, b) => b.last - a.last);
}

/** The section of the last skill question answered before a day */
function lastSection(day: string) {
  const times = answerTimes();
  const last = (topic: PoolTopic) => Math.max(0, ...topic.questions.flatMap(({ id }) => times[id] ?? []).filter((at) => toIsoDay(new Date(at)) < day));
  const [latest] = POOL_TOPICS.map((topic) => ({ section: topic.section, at: last(topic) })).sort((a, b) => b.at - a.at);
  return latest.at > 0 ? latest.section : undefined;
}

/** The day's questions of a skill: the ones answered today, and as many more as the day still asks for */
export function todaysQuestions(topic: PoolTopic, now: Date): QuestionInfo[] {
  const today = toIsoDay(now);
  const answers = loadTopicAnswers();
  const saved = topic.questions.map(({ id }) => answers[id]);
  const isToday = saved.map((entry) => entry !== undefined && toIsoDay(new Date(entry.at)) === today);
  // In other skills, or here before it was started over
  const elsewhere = practicedOn(today).reduce((sum, { count }) => sum + count, 0) - isToday.filter(Boolean).length;
  // From the first one answered today, so a question that was left out stays among them
  const start = isToday.includes(true) ? isToday.indexOf(true) : nextLeft(saved.map(Boolean), lastGiven(saved));
  if (start === undefined) return [];
  return [...topic.questions.keys()]
    .map((i) => (start + i) % topic.questions.length)
    .filter((i) => !saved[i] || isToday[i])
    .slice(0, Math.max(0, dayShare(loadMistakes(), today).practice - elsewhere))
    .sort((a, b) => a - b)
    .map((i) => topic.questions[i]);
}

/** The answers given before a day. What a day asks for comes from them, so that it stays the same all day. */
const before = (day: string, answers: SavedTopicAnswers): SavedTopicAnswers =>
  Object.fromEntries(Object.entries(answers).filter(([, { at }]) => toIsoDay(new Date(at)) < day));

/**
 * The day's questions for a student without a weak skill: hard ones they haven't met, each of another skill, first of
 * the skills with the fewest answers. The sections take turns. Nothing when too few hard ones are left.
 */
export function todaysMix(now: Date): { section: SectionType; questions: QuestionInfo[] } | undefined {
  const today = toIsoDay(now);
  const answers = loadTopicAnswers();
  const isToday = ({ id }: QuestionInfo) => answers[id] !== undefined && toIsoDay(new Date(answers[id].at)) === today;
  const met = seenQuestionIds();
  const graded = gradeAll(loadRunHistory().runs, answers, loadDailyAnswers()).filter(({ day }) => day < today);
  const { id: daily } = dailyQuestion(today);
  const { practice } = dayShare(loadMistakes(), today);
  const first = otherSection(lastSection(today) ?? "math");
  for (const section of [first, otherSection(first)]) {
    const questions = POOL_TOPICS.filter((topic) => topic.section === section)
      .map((topic) => ({ topic, tried: tallySkill(topic, graded).attempted }))
      .sort((a, b) => a.tried - b.tried)
      .flatMap(({ topic }) =>
        topic.questions
          .filter((question) => question.difficulty === "hard" && question.id !== daily && (isToday(question) || !met.has(question.id)))
          .map((question, round) => ({ question, round })),
      )
      .sort((a, b) => a.round - b.round)
      .slice(0, practice)
      .map(({ question }) => question);
    if (questions.length < practice) continue;
    // Skill questions answered elsewhere today count too
    const elsewhere = practicedOn(today).reduce((sum, { count }) => sum + count, 0) - questions.filter(isToday).length;
    let room = practice - elsewhere - questions.filter(isToday).length;
    return { section, questions: questions.filter((question) => isToday(question) || room-- > 0) };
  }
  return undefined;
}

/** What today asks for, in order, and a test for when there is time for more */
export function dayPlan(runs: CompletedRunRecord[], now: Date): { steps: PlanStep[]; more: MoreToDo | null } {
  const { steps, more } = dayQuestions(runs, now);
  const { done, left } = wordsToday(now);
  // More words than the day asks for don't make it longer
  const total = Math.min(done, WORDS_A_DAY) + left.length;
  if (total === 0) return { steps, more };
  const side = done === 0 ? `${total} ${total === 1 ? "word" : "words"}` : left.length > 0 ? `${done} of ${total}` : `${done} done`;
  const words: PlanStep = { key: "words", title: "Word cards", side, done, total, to: "/words" };
  // Before a test in place of the skill: the button of the part before leads to them, not to half an hour.
  // One left in the middle comes first, its clock may be running.
  const last = steps.at(-1);
  const end = last?.key === "test" && !last.underway ? -1 : steps.length;
  // A student who asked for vocabulary starts the day with them
  const at = wants("words") ? (steps[0]?.key === "test" && steps[0].underway ? 1 : 0) : end;
  return { steps: [...steps.slice(0, at), words, ...steps.slice(at)], more };
}

/** The questions among them */
function dayQuestions(runs: CompletedRunRecord[], now: Date): { steps: PlanStep[]; more: MoreToDo | null } {
  const today = toIsoDay(now);
  const tests = loadPracticeTests();
  const answers = loadTopicAnswers();
  const steps: PlanStep[] = [];

  // A full test is taken in one go, so it comes first, unless the page already offers its open module
  const current = tests.find((test) => test.completedAtEpochMs === undefined);
  const left = loadActiveRun().run;
  if (current && !left?.build?.startsWith("pt-")) {
    const size = (key: string) => MODULE_SPEC[key.split("-")[0] as "rw" | "math"].questions;
    const sum = (keys: string[]) => keys.reduce((total, key) => total + size(key), 0);
    const order = moduleOrder(current);
    const done = sum(order.filter((key) => current.modules[key]?.answers));
    steps.push({ key: "test", title: testName(current), side: sideOf(done, sum(order), ""), done, total: sum(order), to: "/test", underway: true });
  }

  const queue = loadMistakes();
  const daily = loadDailyAttempts()[today];
  steps.push({
    key: "daily",
    title: "Daily question",
    side: daily ? (daily.correct ? "Right" : { tomorrow: "Back tomorrow", "in a day or two": "Back soon", later: "Back later", "after your SAT": "Back later" }[missReturns(today)]) : questions(1),
    done: daily ? 1 : 0,
    total: 1,
    to: "/daily",
  });

  const reviews = todaysReviews(queue, today);
  const reviewTotal = reviews.done + reviews.ids.length;
  if (reviewTotal > 0) {
    steps.push({
      key: "mistakes",
      title: "Mistakes",
      side: sideOf(reviews.done, reviewTotal, `${reviews.done} reviewed`),
      done: reviews.done,
      total: reviewTotal,
      to: reviews.ids.length > 0 ? "/mistakes/review?today=1" : "/mistakes",
    });
  }

  // A test taken today counts in place of the skill. A full test doesn't while it has modules left.
  const open = Object.values(current?.modules ?? {}).map((module) => module.runId);
  const taken = listTests(runs, tests).find((test) => isTaken(test) && !open.includes(test.id) && toIsoDay(new Date(test.atEpochMs)) === today);
  if (taken) {
    steps.push({
      key: "test",
      title: taken.title,
      side: `${taken.score === null ? "" : "About "}${testResult(taken)}`,
      done: taken.total,
      total: taken.total,
      to: taken.url,
    });
    return { steps, more: null };
  }
  if (current) return { steps, more: null };

  const graded = gradeAll(runs, answers, loadDailyAnswers());
  // What the student asked for comes first, for as long as a section still has to be measured
  const least = startSection() ?? suggestSection(runs, now);
  const unknown = [least, otherSection(least)].find((section) => !isMeasured(graded, section) && nextSet(runs, section));
  const ask = testToAsk(today);
  // A student who asked for full practice tests gets one as the week's test, and not a second one within a week
  const fullOne: MoreToDo = { title: "Full practice test", time: "2 h 14 min", to: "/practice#test" };
  const mayFull = wants("tests") && !isLastDays(today) && !tests.some((one) => one.sections.length === 2 && (one.completedAtEpochMs ?? 0) >= now.getTime() - 7 * 86_400_000);
  const next = nextUp(runs, tests, now, unknown, !unknown && (mayFull || (!ask && isFullTestTime(today))) ? "full" : ask);
  const size = next.kind === "full" ? 2 * (MODULE_SPEC.rw.questions + MODULE_SPEC.math.questions) : MODULE_SPEC[next.section].questions;
  const test: MoreToDo =
    next.kind === "full"
      ? fullOne
      : {
          title: getBankInfo(next.section, next.moduleNumber, next.build).title,
          time: `${MODULE_SPEC[next.section].seconds / 60} min`,
          run: moduleRunUrl(next.section, "timed", next.moduleNumber, next.build),
        };

  const more = isLastDays(today) ? null : test;

  const practiced = practicedOn(today);
  const count = practiced.reduce((sum, skill) => sum + skill.count, 0);
  const lastSkill = practiced.at(0)?.topic;
  const { practice } = dayShare(queue, today);
  // A pile of mistakes leaves no room for new skill questions
  if (practice === 0 && !unknown && !ask) return { steps, more };
  const finished = count >= practice;
  // Goes on with the skill that was started today. The sections take turns, a day each, or the weaker one would take
  // every day; with nothing weak in its turn, the other one goes on.
  const turn = lastSection(today);
  const mix = practice > 0 && !unknown && !ask && !isLastDays(today) ? todaysMix(now) : undefined;
  const strong = !skillToPractice(graded.filter(({ day }) => day < today), before(today, answers));
  const mixing = mix !== undefined && strong && (!lastSkill || mix.questions.some(({ id }) => answers[id]));
  const skill =
    practice > 0 && lastSkill && (finished || lastSkill.questions.some(({ id }) => !answers[id]))
      ? lastSkill
      : unknown || ask
        ? undefined
        : ((turn && skillToPractice(graded.filter(({ section }) => section !== turn), answers)) ?? skillToPractice(graded, answers));
  if (mix && (mixing || !skill)) {
    steps.push({
      key: "skill",
      title: `Hard ${SECTION_NAMES[mix.section]}`,
      side: sideOf(count, practice, `${count} done`),
      done: count,
      total: practice,
      to: `/practice/random/${mix.section}?today=1`,
    });
    return { steps, more };
  }
  if (!skill) {
    if (!unknown && !more) return { steps, more };
    // The week's test. Or too little is known about a section, or nothing is weak and the hard questions ran out: a
    // module shows where the student stands.
    const underway = left !== null && test.run === moduleRunUrl(left.runType, left.timingMode, left.moduleNumber, left.build);
    // Two hours are not asked of a student whose sections still have to be measured, but they are there to take
    const also = mayFull && next.kind !== "full" ? fullOne : null;
    return { steps: [...steps, { key: "test", title: test.title, side: questions(size), done: 0, total: size, to: test.to, run: test.run, underway }], more: also };
  }
  steps.push({
    key: "skill",
    title: skill.skill,
    side: sideOf(count, practice, `${count} done`),
    done: count,
    total: practice,
    to: `/practice/topic/${skill.slug}${finished ? "" : "?today=1"}`,
  });
  return { steps, more };
}

/** Where a part of the day leads once it is done: the next part, or back to Today */
export function partAfter(key: PlanStep["key"]): { label: string; short: string; to: string } {
  const now = new Date();
  const testDate = loadTestDate();
  // The days around the SAT ask for little, one thing at a time
  const resting = isResting(testDate, toIsoDay(now));
  const next = resting ? undefined : dayPlan(loadRunHistory().runs, now).steps.find((step) => step.key !== key && step.key !== "test" && !isDone(step));
  if (!next?.to) return { label: "Back to Today", short: "Back to Today", to: "/app" };
  return { label: `Next: ${next.title}`, short: next.key === "skill" ? "Next: Practice" : `Next: ${next.title}`, to: next.to };
}
