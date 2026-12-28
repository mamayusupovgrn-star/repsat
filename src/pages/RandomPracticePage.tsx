import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { usePageMeta } from "../components/app/usePageMeta";
import { PracticePlayer, type PracticePlayerProps } from "../components/practice/PracticePlayer";
import { PAGES } from "../config/pages";
import { findQuestion, loadQuestions, textOf } from "../data/question-store";
import type { DifficultyLevel, QuestionInfo, SectionType } from "../data/schemas/question-schema";
import { recordActivity } from "../progress/activity";
import { toIsoDay } from "../progress/dates";
import { PRACTICE_ONLY } from "../progress/mistakes";
import { anyOf, firstOpened, firstRandom, notDone, poolOf } from "../progress/random-practice";
import { countAnswer, KEPT } from "./TopicPracticePage";

/** Questions from every skill of a section, one after another, as long as the student wants */
export function RandomPracticePage({ section, title }: { section: SectionType; title: string }) {
  const [name]: [string] = PAGES[`/practice/random/${section}`];
  usePageMeta(name);
  const navigate = useNavigate();
  const [first] = useState(() => firstRandom(section));
  const [open] = useState(() => notDone(section));
  // Once every question is done they all come again, for practice only
  const again = open.length === 0;
  const pool = again ? poolOf(section) : open;
  const seen = useRef(new Set([first.id]));
  const ahead = useRef<QuestionInfo>(undefined);

  const left = (level?: DifficultyLevel) =>
    pool.filter(({ id, difficulty }) => !seen.current.has(id) && (!level || difficulty === level));

  /** Downloads the next question while the student works on this one */
  const lookAhead = (level?: DifficultyLevel) => {
    ahead.current = anyOf(left(level));
    if (ahead.current) loadQuestions([ahead.current.id])?.catch(() => {});
  };
  useEffect(() => {
    firstOpened(section);
    lookAhead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw: PracticePlayerProps["draw"] = {
    left: () => ({ easy: left("easy").length, medium: left("medium").length, hard: left("hard").length }),
    next: (level) => {
      const take = (info?: QuestionInfo) => {
        if (!info) return undefined;
        seen.current.add(info.id);
        lookAhead(level);
        return findQuestion(info.id);
      };
      const next = ahead.current && (!level || ahead.current.difficulty === level) ? ahead.current : anyOf(left(level));
      return (
        (next && loadQuestions([next.id])?.then(
          () => take(next),
          // Offline: one whose text is already here
          () => take(left(level).find(({ id }) => findQuestion(id))),
        )) ?? take(next)
      );
    },
  };

  return (
    <PracticePlayer
      title={title}
      questions={textOf([first])}
      finishLabel="See results"
      mixed
      draw={draw}
      memory={again ? undefined : { ...KEPT, load: () => ({}) }}
      onExit={() => navigate("/practice")}
      onResult={
        again
          ? () => {
              recordActivity(toIsoDay(new Date()), 1);
              return PRACTICE_ONLY;
            }
          : countAnswer
      }
    />
  );
}
