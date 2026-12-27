import { useEffect, useRef, useState, type ReactNode } from "react";
import { Flag } from "lucide-react";
import { Link } from "react-router";
import type { Question } from "../../data/schemas/question-schema";
import type { GradedQuestionResult } from "../../engine/scoring-engine";
import { fixedMistakeIds } from "../../progress/mistakes";
import { nextLeft } from "../../progress/topic-answers";
import { Liquid } from "../app/Liquid";
import { AnswerReview } from "../summary/AnswerReview";
import { useReviewStep } from "../summary/useReviewStep";
import { ConfirmDialog } from "../exam/ConfirmDialog";
import { SyncNudge } from "../sync/SyncNudge";
import { DIFFICULTY } from "./difficulty";

const LEVELS = ["easy", "medium", "hard"] as const;
const WORDS = { correct: "Correct", incorrect: "Incorrect", fixed: "Fixed", unanswered: "Not done" } as const;

export interface PracticeResultsProps {
  title: string;
  questions: Question[];
  /** One for each question, in the same order */
  results: GradedQuestionResult[];
  /** Shown when this set finished a mistake */
  learned?: ReactNode;
  /** Opens a question to look at, and the results wait */
  onOpen: (index: number) => void;
  /** Leaves the results for the next question to do */
  onKeepGoing: (index: number) => void;
  /** The question the student comes back from */
  returnTo?: number;
  /** Clears the answers of a set that remembers them */
  onStartOver?: () => void;
  /** Lets the student try the missed ones again. Without it, their answers are shown. */
  onFix?: () => void;
  /** Where to go on once the set is done */
  nextSkill?: { skill: string; slug: string };
  onExit: () => void;
}

/** After a practice set: the score of what was answered, the next step, and every question on a map by level */
export function PracticeResults({ title, questions, results, learned, onOpen, onKeepGoing, returnTo, onStartOver, onFix, nextSkill, onExit }: PracticeResultsProps) {
  const { review, open: openReview, close: closeReview } = useReviewStep<{ opener: HTMLElement }>();
  // A missed question that was answered right in a review since
  const [fixed] = useState(() => (onFix ? fixedMistakeIds() : new Set<string>()));
  const outcomes = results.map((r) => (r.outcome === "incorrect" && fixed.has(r.questionId) ? "fixed" : r.outcome));
  const indexesOf = (outcome: (typeof outcomes)[number]) => outcomes.flatMap((o, i) => (o === outcome ? [i] : []));
  const right = indexesOf("correct").length;
  const missed = indexesOf("incorrect");
  const left = indexesOf("unanswered");
  const fixedCount = indexesOf("fixed").length;
  const marked = results.filter((r) => r.flagged).length;
  const answered = right + missed.length + fixedCount;

  const next = nextLeft(results.map((r) => r.outcome !== "unanswered"));

  const returnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => returnRef.current?.focus({ preventScroll: true }), []);

  const [asking, setAsking] = useState(false);
  const startOver = onStartOver && answered > 0 && (
    <button type="button" className="t-quiet" onClick={() => setAsking(true)}>
      Start over
    </button>
  );

  // A topic goes from easy to hard. The mistakes come in any order, so they stay one map.
  const byLevel = questions.every((q, i) => i === 0 || LEVELS.indexOf(questions[i - 1].difficulty) <= LEVELS.indexOf(q.difficulty));
  const groups = (byLevel ? LEVELS : [null])
    .map((level) => ({
      name: level ? DIFFICULTY[level] : "Questions",
      indexes: questions.flatMap((q, i) => (level === null || q.difficulty === level ? [i] : [])),
    }))
    .filter(({ indexes }) => indexes.length > 0);

  const legend = [
    ["correct", "Right", right] as const,
    ...(fixedCount > 0 ? [["fixed", "Fixed", fixedCount] as const] : []),
    ["incorrect", "Missed", missed.length] as const,
    ["unanswered", "Not done", left.length] as const,
  ];

  return (
    <>
      <section className="a-summary p-results" aria-labelledby="summary-title">
        <div className="a-panel r-hero">
          <Liquid level={answered > 0 ? right / answered : 0} />
          <p className="r-label">{title}</p>
          <h1 id="summary-title">
            <span className="r-score-num" data-words={answered === 0 || undefined}>
              {answered > 0 ? `${right} of ${answered}` : "No answers yet"}
            </span>{" "}
            <span className="r-label">
              {answered > 0 && (left.length > 0 ? "right so far, " : "right")}
              {left.length > 0 && `${left.length} question${left.length === 1 ? "" : "s"} left`}
            </span>
          </h1>
        </div>
        {learned}
        <div className="p-actions">
          {next !== undefined && (
            <button type="button" className="a-btn a-btn-primary" onClick={() => onKeepGoing(next)}>
              {answered > 0 ? "Keep going" : "Start"} from {next + 1}
            </button>
          )}
          {missed.length > 0 && (
            <button
              type="button"
              className={next === undefined ? "a-btn a-btn-primary" : "a-btn a-btn-ghost"}
              onClick={(event) => (onFix ? onFix() : openReview({ opener: event.currentTarget }))}
            >
              Fix {missed.length} missed
            </button>
          )}
          {next === undefined && nextSkill && (
            <Link to={`/practice/topic/${nextSkill.slug}`} className={missed.length > 0 ? "a-btn a-btn-ghost" : "a-btn a-btn-primary"}>
              Next skill: {nextSkill.skill}
            </Link>
          )}
          {next === undefined && (
            <button type="button" className={missed.length > 0 || nextSkill ? "a-btn a-btn-ghost" : "a-btn a-btn-primary"} onClick={onExit}>
              Done
            </button>
          )}
          {next === undefined && startOver}
        </div>
        <p className="v-legend">
          {legend.map(([outcome, word, count]) => (
            <span key={outcome}>
              <i className="v-tile" data-outcome={outcome} aria-hidden="true" />
              <span>{`${word} ${count}`}</span>
            </span>
          ))}
          {marked > 0 && (
            <span>
              <i className="v-flag" aria-hidden="true">
                <Flag size={10} strokeWidth={2.5} />
              </i>
              <span>{`Marked ${marked}`}</span>
            </span>
          )}
        </p>
        {groups.map(({ name, indexes }) => (
          <div key={name} className="p-level">
            {byLevel && <h2 className="a-h2">{name}</h2>}
            <ol className="v-map" aria-label={name}>
              {indexes.map((i) => (
                <li key={questions[i].id}>
                  <button
                    ref={i === returnTo ? returnRef : undefined}
                    type="button"
                    className="v-tile a-num"
                    data-outcome={outcomes[i]}
                    aria-label={`Question ${i + 1}, ${WORDS[outcomes[i]]}${results[i].flagged ? ", Marked for review" : ""}`}
                    onClick={() => onOpen(i)}
                  >
                    {i + 1}
                    {results[i].flagged && (
                      <span className="v-flag" aria-hidden="true">
                        <Flag size={10} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
        {next !== undefined && startOver}
        <SyncNudge />
      </section>
      <ConfirmDialog
        isOpen={asking}
        title={`Start ${title} over?`}
        body="This clears your answers here and begins at question 1. Your mistakes and your streak stay."
        cancelLabel="Keep my answers"
        confirmLabel="Start over"
        onCancel={() => setAsking(false)}
        onConfirm={() => onStartOver?.()}
      />
      {review && (
        <AnswerReview
          title={title}
          questions={missed.map((i) => questions[i])}
          results={missed.map((i) => results[i])}
          start={0}
          startView="mistakes"
          mistakesOnly
          opener={review.opener}
          onClose={closeReview}
        />
      )}
    </>
  );
}
