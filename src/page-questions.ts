import { matchPath } from "react-router";
import { loadMath } from "./components/exam/katex";
import { CATALOG_TOPICS } from "./data/catalog";
import { findPoolTopic } from "./data/pool";
import { findQuestionInfo, loadQuestions } from "./data/question-store";
import { getBankInfo, savedRunBank } from "./data/questions";
import type { RunType } from "./data/schemas/question-schema";
import { currentPracticeTest } from "./practice-test/store";
import { dailyQuestion } from "./progress/daily-question";
import { toIsoDay } from "./progress/dates";
import { todaysMix } from "./progress/day-plan";
import { mistakeLists, reviewSession } from "./progress/mistake-lists";
import { firstRandom } from "./progress/random-practice";
import { loadWordGaps } from "./progress/words";
import { getCompletedRunById } from "./storage/storage-service";

/** The questions whose text a page shows */
function shownOn({ pathname, search }: { pathname: string; search: string }): string[] {
  const at = (path: string) => matchPath(path, pathname)?.params;
  const ids = (list: { id: string }[] | undefined) => (list ?? []).map((question) => question.id);

  const runType = at("/run/:runType")?.runType?.toLowerCase();
  if (runType === "intro" || runType === "rw" || runType === "math") {
    const params = new URLSearchParams(search);
    return ids(getBankInfo(runType as RunType, params.get("module"), params.get("build")).questions);
  }
  const slug = at("/practice/topic/:slug")?.slug;
  if (slug) return ids(findPoolTopic(slug)?.questions);
  const section = at("/practice/random/:section")?.section;
  if (section === "rw" || section === "math") {
    const mix = new URLSearchParams(search).get("today") === "1" ? todaysMix(new Date()) : undefined;
    return mix?.section === section ? ids(mix.questions) : [firstRandom(section).id];
  }
  if (at("/daily")) return [dailyQuestion(toIsoDay(new Date())).id];
  if (at("/mistakes/review")) return reviewSession(new URLSearchParams(search), toIsoDay(new Date())).ids;
  // The rest of a list comes when it is opened
  if (at("/mistakes")) return mistakeLists(toIsoDay(new Date())).parts.flatMap(({ rows, first }) => ids(rows.slice(0, first)));
  const runId = at("/review/:runId")?.runId;
  const record = runId ? getCompletedRunById(runId) : null;
  return record ? ids(savedRunBank(record).questions) : [];
}

/** The text of these questions, and the code that draws math if any of them is a Math question */
function loadText(ids: string[]): Promise<unknown> | undefined {
  const waits = [loadQuestions(ids), ids.some((id) => findQuestionInfo(id)?.section === "math") ? loadMath() : undefined];
  return waits.some(Boolean) ? Promise.all(waits) : undefined;
}

/** Downloads what a page shows. Returns undefined when the page can open right away. */
export function loadPageQuestions(url: { pathname: string; search: string }): Promise<unknown> | undefined {
  // The start page of a practice test module is read for a while: its questions come in meanwhile
  if (matchPath("/test", url.pathname)) {
    const modules = Object.values(currentPracticeTest()?.modules ?? {});
    loadText(modules.filter((module) => !module.answers).flatMap((module) => module.questionIds))?.catch(() => {});
  }
  if (matchPath("/words", url.pathname)) return loadWordGaps();
  const lesson = matchPath("/lessons/:slug", url.pathname)?.params.slug;
  if (lesson) return CATALOG_TOPICS.find(({ slug }) => slug === lesson)?.section === "math" ? loadMath() : undefined;
  // The list of mistakes shows its math as plain text
  return matchPath("/mistakes", url.pathname) ? loadQuestions(shownOn(url)) : loadText(shownOn(url));
}
