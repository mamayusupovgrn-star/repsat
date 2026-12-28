import { matchPath } from "react-router";
import { findPoolTopic } from "./data/pool";
import { loadQuestions } from "./data/question-store";
import { getBankInfo, savedRunBank } from "./data/questions";
import type { RunType } from "./data/schemas/question-schema";
import { currentPracticeTest } from "./practice-test/store";
import { loadDailyAttempts, pickDailyQuestion } from "./progress/daily";
import { toIsoDay } from "./progress/dates";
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
  if (section === "rw" || section === "math") return [firstRandom(section).id];
  if (at("/daily")) {
    const today = toIsoDay(new Date());
    const answered = loadDailyAttempts()[today]?.questionId;
    return [pickDailyQuestion(today).id, ...(answered ? [answered] : [])];
  }
  if (at("/mistakes/review")) return reviewSession(new URLSearchParams(search), toIsoDay(new Date())).ids;
  // The rest of a list comes when it is opened
  if (at("/mistakes")) return mistakeLists(toIsoDay(new Date())).parts.flatMap(({ rows, first }) => ids(rows.slice(0, first)));
  const runId = at("/review/:runId")?.runId;
  const record = runId ? getCompletedRunById(runId) : null;
  return record ? ids(savedRunBank(record).questions) : [];
}

/** Downloads what a page shows. Returns undefined when the page can open right away. */
export function loadPageQuestions(url: { pathname: string; search: string }): Promise<unknown> | undefined {
  // The start page of a practice test module is read for a while: its questions come in meanwhile
  if (matchPath("/test", url.pathname)) {
    const modules = Object.values(currentPracticeTest()?.modules ?? {});
    loadQuestions(modules.filter((module) => !module.answers).flatMap((module) => module.questionIds))?.catch(() => {});
  }
  if (matchPath("/words", url.pathname)) return loadWordGaps();
  return loadQuestions(shownOn(url));
}
