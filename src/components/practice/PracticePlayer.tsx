import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import type { Question } from "../../data/schemas/question-schema";
import { gradeSingleQuestion } from "../../engine/scoring-engine";
import { MathText } from "../exam/MathText";
import { PassagePane } from "../exam/PassagePane";
import { QuestionPane } from "../exam/QuestionPane";

type Choice = "A" | "B" | "C" | "D";

/** Full-screen frame for practice: a close button, the title and a slim progress bar */
export function PlayerFrame({
  title,
  progress,
  onExit,
  children,
  footer,
}: {
  title: string;
  /** current: the question on screen (0-based); done: answers checked so far */
  progress?: { current: number; done: number; total: number };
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
        {progress && (
          <span className="a-sub a-num">
            {progress.current + 1} of {progress.total}
          </span>
        )}
        {progress && (
          <span className="a-player-progress" aria-hidden="true">
            <span style={{ "--pct": `${(progress.done / progress.total) * 100}%` } as React.CSSProperties} />
          </span>
        )}
      </header>
      <main id="main" className="a-player-main">
        {children}
      </main>
      {footer && <div className="a-player-bar">{footer}</div>}
    </div>
  );
}

/** What a checked answer looks like: verdict, the right answer, the explanation */
export function Feedback({ question, correct, note }: { question: Question; correct: boolean; note?: string }) {
  const { correctAnswerDisplay } = gradeSingleQuestion(question, null);
  return (
    <div className="a-feedback" data-correct={correct} role="status">
      <p className="a-feedback-verdict">
        <span className="a-feedback-icon" aria-hidden="true">
          {correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
        </span>
        {correct ? "Correct" : "Not quite"}
      </p>
      <p className="a-feedback-answer">
        Right answer: <strong>{correctAnswerDisplay}</strong>
      </p>
      {note && <p className="a-feedback-note">{note}</p>}
      <h3 className="a-feedback-head">Explanation</h3>
      <div className="a-feedback-text">
        <MathText text={question.explanation} />
      </div>
    </div>
  );
}

export interface PracticePlayerProps {
  title: string;
  questions: Question[];
  /** Called once per checked answer; may return a note such as "Next review in 3 days" */
  onResult: (question: Question, answer: string | null, correct: boolean) => string | void;
  onExit: () => void;
  finishLabel: string;
}

interface Checked {
  correct: boolean;
  note?: string;
}

/** One question at a time: answer, Check, read the explanation, Next. No timer. */
export function PracticePlayer({ title, questions, onResult, onExit, finishLabel }: PracticePlayerProps) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [crossOutMode, setCrossOutMode] = useState(false);
  const [crossedOut, setCrossedOut] = useState<Choice[]>([]);
  const [flagged, setFlagged] = useState(false);
  const [results, setResults] = useState<Checked[]>([]);
  const [finished, setFinished] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const question = questions[index];
  const checked = results[index];
  const isLast = index === questions.length - 1;

  const check = () => {
    const correct = gradeSingleQuestion(question, answer).outcome === "correct";
    const note = onResult(question, answer, correct) ?? undefined;
    setResults((prev) => [...prev, { correct, note }]);
    // Let the verdict render, then bring it into view
    requestAnimationFrame(() => feedbackRef.current?.scrollIntoView?.({
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest",
      }));
  };

  const next = () => {
    if (isLast) {
      if (questions.length === 1) onExit();
      else setFinished(true);
      return;
    }
    setIndex(index + 1);
    setAnswer(null);
    setCrossedOut([]);
    setCrossOutMode(false);
    setFlagged(false);
    window.scrollTo?.({ top: 0 });
  };

  if (finished) {
    const right = results.filter((result) => result.correct).length;
    return (
      <PlayerFrame title={title} onExit={onExit}>
        <section className="a-card a-summary a-rise" aria-labelledby="summary-title">
          <h1 id="summary-title" className="a-h1 a-num">
            {right} of {questions.length} right
          </h1>
          <ul className="a-summary-list">
            {questions.map((q, i) => (
              <li key={q.id} data-correct={results[i]?.correct}>
                <span className="a-feedback-icon" aria-hidden="true">
                  {results[i]?.correct ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}
                </span>
                <span>
                  {q.domain}
                  {results[i]?.note && <span className="a-sub"> · {results[i].note}</span>}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="a-btn a-btn-primary" onClick={onExit}>
            Done
          </button>
        </section>
      </PlayerFrame>
    );
  }

  const hasLeft = Boolean(question.passage || question.assets?.length);

  return (
    <PlayerFrame
      title={title}
      progress={{ current: index, done: results.length, total: questions.length }}
      onExit={onExit}
      footer={
        checked ? (
          <button type="button" className="a-btn a-btn-primary" onClick={next}>
            <span>{isLast ? finishLabel : "Next"}</span>
            <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="a-btn a-btn-primary" onClick={check} disabled={answer === null || answer.trim() === ""}>
            Check
          </button>
        )
      }
    >
      <div key={question.id} className="a-player-body a-rise" data-split={hasLeft}>
        {hasLeft && (
          <section className="a-card a-player-passage" aria-label={question.section === "rw" ? "Passage" : "Figure"}>
            <PassagePane
              questionId={question.id}
              passage={question.passage}
              assets={question.assets}
              enableHighlights={false}
              disabled={Boolean(checked)}
            />
          </section>
        )}
        <section className="a-card a-player-question" aria-label="Question">
          <QuestionPane
            runType={question.section}
            question={question}
            questionNumber={index + 1}
            answer={answer}
            disabled={Boolean(checked)}
            flagged={flagged}
            crossOutMode={crossOutMode}
            crossedOutChoices={crossedOut}
            canUndoCrossOut={false}
            dismissedHints={[]}
            tipsSkipped
            onAnswerChange={setAnswer}
            onToggleFlag={() => setFlagged(!flagged)}
            onToggleCrossOutMode={() => setCrossOutMode(!crossOutMode)}
            onToggleCrossOutChoice={(choice) =>
              setCrossedOut((prev) => (prev.includes(choice) ? prev.filter((c) => c !== choice) : [...prev, choice]))
            }
            onUndoCrossOut={() => {}}
            onDismissHint={() => {}}
            onSkipTips={() => {}}
          />
          {checked && (
            <div ref={feedbackRef}>
              <Feedback question={question} correct={checked.correct} note={checked.note} />
            </div>
          )}
        </section>
      </div>
    </PlayerFrame>
  );
}
