import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Bookmark, Calculator, Clock, Strikethrough, X } from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import { gradeSingleQuestion } from "../../engine/scoring-engine";
import { GridInInput } from "../exam/GridInInput";
import { MathText } from "../exam/MathText";
import { McqOptions } from "../exam/McqOptions";
import { PassagePane } from "../exam/PassagePane";
import { Learned } from "./Learned";
import { ReportQuestion } from "./ReportQuestion";
import { INITIAL_CALCULATOR_STATE } from "../tools/calculator-state";
import { GraphingCalculator } from "../tools/GraphingCalculator";
import { SyncNudge } from "../sync/SyncNudge";
import { snippet } from "./snippet";

type Choice = "A" | "B" | "C" | "D";

export const DIFFICULTY = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

/** Full-screen frame for practice: close button, title, optional centre content (the question boxes) */
export function PlayerFrame({
  title,
  center,
  onExit,
  children,
  footer,
}: {
  title: string;
  center?: ReactNode;
  onExit: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="app theme-auto a-player">
      <header className="a-player-top">
        <button type="button" className="a-icon-btn" aria-label="Close practice" onClick={onExit}>
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </button>
        <p className="a-player-title">{title}</p>
        {center}
      </header>
      <main id="main" className="a-player-main">
        {children}
      </main>
      {footer && <div className="a-player-bar">{footer}</div>}
    </div>
  );
}

/** "Incorrect. You chose C. The correct answer is B." in plain words */
function resultSentence(question: Question, answer: string | null, correct: boolean): string {
  if (correct) return "Correct.";
  const { correctAnswerDisplay } = gradeSingleQuestion(question, null);
  const yours = answer?.trim()
    ? `You ${question.type === "mcq" ? "chose" : "entered"} ${answer.trim()}. `
    : "";
  return `Incorrect. ${yours}The correct answer is ${correctAnswerDisplay}.`;
}

/** The verdict line, an optional note and the explanation, shown under a checked question */
export function Feedback({
  question,
  answer,
  correct,
  note,
  learned,
}: {
  question: Question;
  answer: string | null;
  correct: boolean;
  note?: string;
  /** Shown in place of the note when this answer was a mistake's last step */
  learned?: ReactNode;
}) {
  const [verdict, ...rest] = resultSentence(question, answer, correct).split(" ");
  return (
    <div className="a-result">
      <p className="a-result-line">
        <strong data-correct={correct}>{verdict}</strong> {rest.join(" ")}
      </p>
      {learned ?? (note && <p className="a-result-note">{note}</p>)}
      <section className="a-explain" aria-labelledby={`explain-${question.id}`}>
        <h3 id={`explain-${question.id}`} className="a-explain-head">
          Explanation
        </h3>
        <div className="a-explain-text">
          <MathText text={question.explanation} />
        </div>
      </section>
      <ReportQuestion questionId={question.id} />
    </div>
  );
}

export interface PracticePlayerProps {
  title: string;
  questions: Question[];
  /**
   * Called once per graded answer; may return a note such as "Next review in 3 days".
   * `learned` marks a mistake's last step, with how many are learned now.
   */
  onResult: (question: Question, answer: string | null, correct: boolean) => string | { note: string; learned: number } | void;
  onExit: () => void;
  finishLabel: string;
}

interface Graded {
  correct: boolean;
  note?: string;
  learned?: number;
}

const isAnswered = (answer: string | null | undefined) => Boolean(answer && answer.trim() !== "");

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Questions one at a time with Back, Check and Next. Check is optional: answers left
 * unchecked are graded when the set ends, and unanswered ones are skipped.
 * A one-question set (the daily question) is Check, then finish.
 */
export function PracticePlayer({ title, questions, onResult, onExit, finishLabel }: PracticePlayerProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<string | null>>(() => questions.map(() => null));
  const [graded, setGraded] = useState<Array<Graded | undefined>>(() => questions.map(() => undefined));
  const [crossedOut, setCrossedOut] = useState<Choice[][]>(() => questions.map(() => []));
  const [bookmarked, setBookmarked] = useState<boolean[]>(() => questions.map(() => false));
  const [seconds, setSeconds] = useState<number[]>(() => questions.map(() => 0));
  const [crossOutMode, setCrossOutMode] = useState(false);
  const [finished, setFinished] = useState(false);
  // Where a mistake was just learned: its animation plays there once
  const [justLearned, setJustLearned] = useState<number | "end" | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  // One calculator for the whole set, as on the test: what the student typed or graphed stays between questions
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [calculatorState, setCalculatorState] = useState(INITIAL_CALCULATOR_STATE);
  const graphRef = useRef<unknown>(null);

  const question = questions[index];
  const answer = answers[index];
  const result = graded[index];
  const isLast = index === questions.length - 1;
  const single = questions.length === 1;

  // A stopwatch per question, paused once it's graded
  useEffect(() => {
    if (finished || result) return;
    const timer = window.setInterval(() => {
      setSeconds((prev) => prev.map((value, i) => (i === index ? value + 1 : value)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [index, finished, result]);

  const update = <T,>(list: T[], at: number, value: T) => list.map((item, i) => (i === at ? value : item));

  const grade = (at: number): Graded => {
    const correct = gradeSingleQuestion(questions[at], answers[at]).outcome === "correct";
    const result = onResult(questions[at], answers[at], correct) ?? undefined;
    return typeof result === "object" ? { correct, ...result } : { correct, note: result };
  };

  const goTo = (at: number) => {
    setIndex(at);
    setJustLearned(null);
    setCrossOutMode(false);
    window.scrollTo?.({ top: 0 });
  };

  const check = () => {
    const now = grade(index);
    setGraded(update(graded, index, now));
    if (now.learned) setJustLearned(index);
    // Let the result slide open (.a-open), then bring it into view. Without motion it still opens one frame late.
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => resultRef.current?.scrollIntoView?.({ behavior: still ? "auto" : "smooth", block: "nearest" }), still ? 60 : 420);
  };

  const finish = () => {
    const all = graded.map((g, i) => g ?? (isAnswered(answers[i]) ? grade(i) : undefined));
    setGraded(all);
    setJustLearned(all.some((g, i) => g?.learned && !graded[i]) ? "end" : null);
    setFinished(true);
    window.scrollTo?.({ top: 0 });
  };

  const next = () => {
    if (single) onExit();
    else if (isLast) finish();
    else goTo(index + 1);
  };

  if (finished) {
    const right = graded.filter((g) => g?.correct).length;
    const learned = graded.flatMap((g) => g?.learned ?? []);
    return (
      <PlayerFrame title={title} onExit={onExit}>
        <section className="a-summary" aria-labelledby="summary-title">
          <h1 id="summary-title" className="a-h1 a-num">
            {right} of {questions.length} correct
          </h1>
          {learned.length > 0 && <Learned count={learned.length} total={Math.max(...learned)} fresh={justLearned === "end"} />}
          <ol className="a-summary-list">
            {questions.map((q, i) => {
              const g = graded[i];
              const state = g ? (g.correct ? "correct" : "wrong") : "skipped";
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    className="a-summary-row"
                    data-state={state}
                    onClick={() => {
                      setFinished(false);
                      goTo(i);
                    }}
                  >
                    <span className="a-summary-num a-num">{i + 1}</span>
                    <span className="a-summary-topic">
                      {snippet(q)}
                      <span className="a-sub">
                        {q.domain}
                        {g?.note && ` · ${g.note}`}
                      </span>
                    </span>
                    <span className="a-summary-state">
                      {state === "correct" ? "Correct" : state === "wrong" ? "Incorrect" : "Skipped"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" className="a-btn a-btn-primary" onClick={onExit}>
            Done
          </button>
          <SyncNudge />
        </section>
      </PlayerFrame>
    );
  }

  const hasLeft = Boolean(question.passage || question.assets?.length);
  const answered = isAnswered(answer);

  const center = (
    <>
      {!single && (
        <nav className="a-qnav" aria-label="Questions">
          <ol>
            {questions.map((q, i) => {
              const g = graded[i];
              const state = g ? (g.correct ? "correct" : "wrong") : isAnswered(answers[i]) ? "answered" : "empty";
              const label = { correct: "correct", wrong: "incorrect", answered: "answered", empty: "not answered" }[state];
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    className="a-qnav-box a-num"
                    data-state={state}
                    data-bookmarked={bookmarked[i] || undefined}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Question ${i + 1}, ${label}${bookmarked[i] ? ", bookmarked" : ""}`}
                    onClick={() => goTo(i)}
                  >
                    {i + 1}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <span className="a-player-clock a-num" aria-label="Time on this question">
        <Clock size={15} strokeWidth={2} aria-hidden="true" />
        {clock(seconds[index])}
      </span>
    </>
  );

  return (
    <PlayerFrame
      title={title}
      center={center}
      onExit={onExit}
      footer={
        <>
          {index > 0 && (
            <button type="button" className="a-btn a-btn-ghost a-btn-back" onClick={() => goTo(index - 1)}>
              <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
              <span>Back</span>
            </button>
          )}
          <span className="a-player-bar-gap" />
          {!result && (
            <button
              type="button"
              className={single ? "a-btn a-btn-primary" : "a-btn a-btn-ghost"}
              onClick={check}
              disabled={!answered}
            >
              Check
            </button>
          )}
          {(!single || result) && (
            <button type="button" className="a-btn a-btn-primary" onClick={next}>
              <span>{single || isLast ? finishLabel : "Next"}</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </>
      }
    >
      <p className="sr-only" role="status">
        {result ? `${resultSentence(question, answer, result.correct)}${result.learned ? " Learned." : ""}` : ""}
      </p>
      <div key={question.id} className="a-player-body" data-split={hasLeft}>
        {hasLeft && (
          <section className="a-player-passage" aria-label={question.section === "rw" ? "Passage" : "Figure"}>
            <PassagePane
              questionId={question.id}
              passage={question.passage}
              assets={question.assets}
              enableHighlights={false}
              disabled={Boolean(result)}
            />
          </section>
        )}
        <section className="a-player-question" aria-labelledby="question-title">
          <div className="a-q-head">
            <h1 id="question-title" className="a-q-title">
              Question {index + 1}
            </h1>
            <span className="a-q-topic">{question.domain}</span>
            <span className="a-q-topic">{DIFFICULTY[question.difficulty]}</span>
            <span className="a-q-tools">
              {question.section === "math" && (
                <button
                  type="button"
                  className="a-icon-btn"
                  aria-label="Calculator"
                  aria-pressed={calculatorOpen}
                  onClick={() => setCalculatorOpen(!calculatorOpen)}
                >
                  <Calculator size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="a-icon-btn"
                aria-label="Bookmark this question"
                aria-pressed={bookmarked[index]}
                onClick={() => setBookmarked(update(bookmarked, index, !bookmarked[index]))}
              >
                <Bookmark size={18} strokeWidth={2} aria-hidden="true" />
              </button>
              {question.type === "mcq" && !result && (
                <button
                  type="button"
                  className="a-icon-btn"
                  aria-label="Cross out choices"
                  aria-pressed={crossOutMode}
                  onClick={() => setCrossOutMode(!crossOutMode)}
                >
                  <Strikethrough size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </span>
          </div>

          <div className="a-q-prompt">
            <MathText text={question.prompt} />
          </div>

          {question.type === "mcq" ? (
            <McqOptions
              questionId={question.id}
              choices={question.choices}
              selectedChoiceId={answer}
              disabled={Boolean(result)}
              crossOutMode={crossOutMode}
              crossedOutChoices={crossedOut[index]}
              onSelect={(choice) => setAnswers(update(answers, index, choice))}
              onToggleCrossOut={(choice) => {
                const current = crossedOut[index];
                const nextList = current.includes(choice) ? current.filter((c) => c !== choice) : [...current, choice];
                setCrossedOut(update(crossedOut, index, nextList));
              }}
              reveal={result ? { correctId: question.correctAnswer } : undefined}
            />
          ) : (
            <GridInInput
              questionId={question.id}
              value={answer}
              disabled={Boolean(result)}
              onChange={(value) => setAnswers(update(answers, index, value))}
            />
          )}

          {result && (
            <div ref={resultRef} className="a-open">
              <Feedback
                question={question}
                answer={answer}
                correct={result.correct}
                note={result.note}
                learned={result.learned && <Learned count={1} total={result.learned} fresh={justLearned === index} />}
              />
            </div>
          )}
        </section>
      </div>
      <GraphingCalculator
        isOpen={calculatorOpen && question.section === "math"}
        state={calculatorState}
        onStateChange={setCalculatorState}
        graph={graphRef}
        onClose={() => setCalculatorOpen(false)}
      />
    </PlayerFrame>
  );
}
