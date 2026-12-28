import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Link } from "react-router";
import { ArrowLeft, ChevronDown, ChevronUp, Clock, Flag, X } from "lucide-react";
import type { Question, QuestionAsset } from "../../data/schemas/question-schema";
import type { GradedQuestionResult } from "../../engine/scoring-engine";
import { formatClock } from "../../engine/timer-engine";
import { toIsoDay } from "../../progress/dates";
import { dueMistakeIds, isPiledUp, loadMistakes } from "../../progress/mistakes";
import { DiagramZoomModal } from "../exam/DiagramZoomModal";
import { Explanation } from "../exam/Explanation";
import { MathText } from "../exam/MathText";
import { McqOptions } from "../exam/McqOptions";
import { PassagePane } from "../exam/PassagePane";
import { QUESTION_TITLE_ID } from "../exam/QuestionStrip";
import { SplitPane } from "../exam/SplitPane";
import { ToolButton } from "../exam/ToolButton";
import { DIFFICULTY } from "../practice/difficulty";
import { ReportQuestion } from "../practice/ReportQuestion";
import { AnswerMap, OUTCOME_WORDS } from "./AnswerMap";
import { TestTitle } from "../exam/TestTitle";

export type ReviewView = "all" | "mistakes";

export interface AnswerReviewProps {
  title: string;
  questions: Question[];
  results: GradedQuestionResult[];
  /** The question to open first */
  start: number;
  startView?: ReviewView;
  /** The intro is not graded: no verdicts, and no mistakes to go through */
  graded?: boolean;
  /** Gets the focus back at the end */
  opener: HTMLElement | null;
  onClose: () => void;
}

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

export const missedIndexes = (results: GradedQuestionResult[]) =>
  results.flatMap((result, i) => (result.outcome === "correct" ? [] : [i]));

/**
 * The answers after a test, over the whole screen. "All" is the test's own layout with the answers shown;
 * "Mistakes" goes through the missed questions one at a time, the reason first.
 */
export function AnswerReview({ title, questions, results, start, startView = "all", graded = true, opener, onClose }: AnswerReviewProps) {
  const [index, setIndex] = useState(start);
  const [view, setView] = useState<ReviewView>(startView);
  const [mapOpen, setMapOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  const [zoomed, setZoomed] = useState<{ asset: QuestionAsset; from: HTMLElement | null } | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const currentTileRef = useRef<HTMLButtonElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLHeadingElement>(null);

  const mistakes = missedIndexes(results);
  const step = mistakes.indexOf(index);
  const inMistakes = view === "mistakes";
  const question = questions[index];
  const result = results[index];

  const closeMap = () => {
    setMapOpen(false);
    pillRef.current?.focus();
  };

  // What Escape does right now, for the listener below
  const escapeRef = useRef(onClose);
  useEffect(() => {
    escapeRef.current = mapOpen ? closeMap : onClose;
  });

  useEffect(() => {
    const page = pageRef.current;
    page?.focus({ preventScroll: true });
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      // A zoomed figure on top has its own keys
      if (page?.querySelector('[aria-modal="true"]')) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        escapeRef.current();
      } else if (event.key === "Tab" && page) {
        // The page behind is covered: Tab goes round inside the review
        const stops = Array.from(page.querySelectorAll<HTMLElement>(FOCUSABLE));
        const active = document.activeElement as HTMLElement | null;
        const inside = active !== page && page.contains(active);
        const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
        if (!inside || active === edge) {
          event.preventDefault();
          (event.shiftKey ? stops[stops.length - 1] : stops[0])?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.documentElement.style.overflow = before;
      // The results put themselves back where they were (useReviewStep)
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  // A new question starts at its top. The pressed button can be gone with the old one: the page then holds the focus.
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    mainRef.current!.scrollTop = 0;
    if (finished) endRef.current?.focus();
    else if (!page.contains(document.activeElement)) page.focus({ preventScroll: true });
  }, [index, view, finished]);

  useEffect(() => {
    if (!mapOpen) return;
    currentTileRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!mapRef.current?.contains(target) && !pillRef.current?.contains(target)) setMapOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [mapOpen]);

  const show = (next: ReviewView) => {
    setView(next);
    setMapOpen(false);
    setFinished(false);
    // From a right answer to the next missed one, or the last when none is left
    if (next === "mistakes" && step < 0) setIndex(mistakes.find((i) => i > index) ?? mistakes[mistakes.length - 1]);
  };

  const back = inMistakes ? mistakes[step - 1] : index > 0 ? index - 1 : undefined;
  const next = inMistakes ? mistakes[step + 1] : index < questions.length - 1 ? index + 1 : undefined;
  const forward = () => {
    if (next !== undefined) setIndex(next);
    else if (inMistakes) setFinished(true);
    else onClose();
  };

  const place = `Question ${index + 1} of ${questions.length}`;
  const hasLeft = Boolean(question.passage || question.assets?.length);
  const source = hasLeft && (
    <PassagePane
      questionId={question.id}
      passage={question.passage}
      assets={question.assets}
      enableHighlights={false}
      onZoomAsset={(asset, from) => setZoomed({ asset, from: from ?? null })}
    />
  );

  return (
    <div ref={pageRef} className="v-review a-test" role="dialog" aria-modal="true" aria-label={place} tabIndex={-1}>
      <p className="sr-only" role="status">
        {finished ? "" : `${place}${graded ? `. ${OUTCOME_WORDS[result.outcome]}` : ""}`}
      </p>

      <header className="a-test-top">
        <div className="a-test-name">
          <p>
            <TestTitle title={title} />
          </p>
          <span className="v-sub">Answer review</span>
        </div>
        {graded && mistakes.length > 0 ? (
          <div className="v-switch" role="group" aria-label="Questions to review">
            <button type="button" aria-pressed={!inMistakes} onClick={() => show("all")}>
              All {questions.length}
            </button>
            <button type="button" aria-pressed={inMistakes} onClick={() => show("mistakes")}>
              Mistakes {mistakes.length}
            </button>
          </div>
        ) : (
          <span />
        )}
        <div className="a-test-tools">
          <ToolButton icon={X} word="Close" onClick={onClose} />
        </div>
      </header>

      <div ref={mainRef} className="a-test-main">
        {inMistakes && (
          <div className="v-steps" aria-hidden="true">
            {mistakes.map((at, i) => (
              <i key={at} data-state={finished || i < step ? "done" : i === step ? "now" : undefined} />
            ))}
          </div>
        )}
        {finished ? (
          <End ref={endRef} mistakes={mistakes.map((i) => questions[i])} onClose={onClose} />
        ) : inMistakes ? (
          <Mistake key={question.id} number={step + 1} total={mistakes.length} question={question} result={result} source={source} />
        ) : (
          <SplitPane
            id={question.id}
            leftLabel={question.section === "rw" ? "Passage" : "Figure"}
            left={source}
            right={
              <>
                <div className="a-test-strip">
                  <h2 id={QUESTION_TITLE_ID} className="a-num" aria-label={`Question ${index + 1}`}>
                    {index + 1}
                  </h2>
                  {graded && (
                    <strong className="v-verdict" data-outcome={result.outcome}>
                      {OUTCOME_WORDS[result.outcome]}
                    </strong>
                  )}
                  {result.flagged && (
                    <span className="v-marked">
                      <Flag size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Marked for review</span>
                    </span>
                  )}
                  <TimeSpent seconds={result.seconds} />
                </div>
                <div className="a-test-prompt font-reading">
                  <MathText text={question.prompt} />
                </div>
                <Answers question={question} submitted={result.submittedAnswer} />
                <section className="v-why">
                  <Why question={question} />
                </section>
                <ReportQuestion questionId={question.id} />
              </>
            }
          />
        )}
      </div>

      {!finished && (
        <footer className="a-test-foot">
          <span className="a-test-about">{`${question.domain} · ${DIFFICULTY[question.difficulty]}`}</span>
          {!inMistakes && (
            <div className="a-test-place">
              <button
                ref={pillRef}
                type="button"
                className="a-test-pill a-num"
                aria-label={place}
                aria-expanded={mapOpen}
                onClick={() => setMapOpen(!mapOpen)}
              >
                <span>Question </span>
                {index + 1} of {questions.length}
                {mapOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
              </button>
              {mapOpen && (
                <div ref={mapRef} className="v-pop">
                  <AnswerMap
                    label="Questions"
                    results={results}
                    current={index}
                    currentRef={currentTileRef}
                    onSelect={(at) => {
                      setIndex(at);
                      closeMap();
                    }}
                  />
                </div>
              )}
            </div>
          )}
          <div className="a-test-actions">
            {back !== undefined && (
              <button type="button" className="a-test-btn" onClick={() => setIndex(back)}>
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            <button type="button" className="a-test-btn a-test-btn-main" onClick={forward}>
              {inMistakes ? (next === undefined ? "Finish" : "Next mistake") : next === undefined ? "Done" : "Next"}
            </button>
          </div>
        </footer>
      )}
      <DiagramZoomModal asset={zoomed?.asset ?? null} returnFocusTo={zoomed?.from ?? null} onClose={() => setZoomed(null)} />
    </div>
  );
}

function TimeSpent({ seconds }: { seconds: number | undefined }) {
  if (seconds === undefined) return null;
  return (
    <span className="v-spent">
      <Clock size={14} strokeWidth={2} aria-hidden="true" />
      <span>You spent {formatClock(seconds)} here</span>
    </span>
  );
}

function Why({ question }: { question: Question }) {
  return (
    <>
      <h3>{question.type === "mcq" ? `Why ${question.correctAnswer} is right` : "How to solve it"}</h3>
      <div>
        <Explanation text={question.explanation} />
      </div>
    </>
  );
}

/** The choices with the right one and the student's marked, or both typed answers side by side */
function Answers({ question, submitted, only }: { question: Question; submitted: string | null; only?: string[] }) {
  if (question.type === "mcq") {
    return (
      <McqOptions
        questionId={question.id}
        choices={only ? question.choices.filter((choice) => only.includes(choice.id)) : question.choices}
        selectedChoiceId={submitted}
        disabled
        crossOutMode={false}
        crossedOutChoices={[]}
        onSelect={() => {}}
        onToggleCrossOut={() => {}}
        reveal={{ correctId: question.correctAnswer }}
      />
    );
  }
  return (
    <dl className="v-typed">
      <div>
        <dt>Your answer</dt>
        <dd>{submitted?.trim() || "Skipped"}</dd>
      </div>
      <div data-right="true">
        <dt>Correct answer</dt>
        <dd>
          <MathText text={question.acceptedAnswers.displayAnswer} />
        </dd>
      </div>
    </dl>
  );
}

function Mistake({
  number,
  total,
  question,
  result,
  source,
}: {
  number: number;
  total: number;
  question: Question;
  result: GradedQuestionResult;
  source: ReactNode;
}) {
  const [allChoices, setAllChoices] = useState(false);
  const yours = result.outcome === "unanswered" ? null : result.submittedAnswer;
  const mcq = question.type === "mcq";

  return (
    <article className="v-mistake">
      <header>
        <p>
          Mistake {number} of {total} · {question.domain}
        </p>
        <TimeSpent seconds={result.seconds} />
        <h2>
          {yours ? `You ${mcq ? "chose" : "entered"} ${yours.trim()}. ` : "You skipped this one. "}
          The answer is <MathText text={result.correctAnswerDisplay} />.
        </h2>
      </header>
      <section className="v-why">
        <Why question={question} />
      </section>
      <div className="v-question">
        {source}
        <div className="a-test-prompt font-reading">
          <MathText text={question.prompt} />
        </div>
        {mcq && (
          <>
            <Answers question={question} submitted={yours} only={allChoices ? undefined : [question.correctAnswer, yours ?? ""]} />
            {!allChoices && (
              <button type="button" className="t-quiet" onClick={() => setAllChoices(true)}>
                Show all choices
              </button>
            )}
          </>
        )}
        <ReportQuestion questionId={question.id} />
      </div>
    </article>
  );
}

function End({ ref, mistakes, onClose }: { ref: Ref<HTMLHeadingElement>; mistakes: Question[]; onClose: () => void }) {
  const queue = loadMistakes();
  const today = toIsoDay(new Date());
  const due = dueMistakeIds(queue, today);
  const isDue = mistakes.some((question) => due.includes(question.id));
  const queued = mistakes.flatMap(({ id }) => (queue[id] ? [id] : []));
  // Of a pile, a section's review has only the active ones, and these may not be among them
  const review = isPiledUp(queue, today) ? `id=${queued.filter((id) => due.includes(id)).join()}` : `section=${mistakes[0].section}`;
  return (
    <div className="v-end">
      <h2 ref={ref} tabIndex={-1}>
        {mistakes.length === 1 ? "1 mistake reviewed" : `All ${mistakes.length} mistakes reviewed`}
      </h2>
      <p>
        {isDue
          ? "Now try them again without looking. Each one counts as its review today."
          : queued.length > 0
          ? "Now try them again without looking. This is practice only, so their review days stay the same."
          : "You can open them again from the map any time."}
      </p>
      <div>
        {queued.length > 0 && (
          <Link to={`/mistakes/review?${isDue ? review : `id=${queued.join()}`}`} replace className="a-test-btn a-test-btn-main">
            Practice mistakes
          </Link>
        )}
        <button type="button" className="a-test-btn" onClick={onClose}>
          Back to results
        </button>
      </div>
    </div>
  );
}
