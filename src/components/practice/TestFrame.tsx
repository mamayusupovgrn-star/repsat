import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { BookOpen, Calculator, ChevronDown, ChevronUp, Clock, Highlighter, LogOut, X } from "lucide-react";
import { QuestionNavigator, type QuestionNavigatorItem, type QuestionNavigatorProps } from "../exam/QuestionNavigator";
import { TestTitle } from "../exam/TestTitle";
import { ToolButton } from "../exam/ToolButton";
import { formatClock } from "../../engine/timer-engine";
import { WelcomeLine } from "./WelcomeLine";

export interface TestFrameProps {
  title: string;
  section: "rw" | "math";
  /** A one-question set, such as the daily question: nothing to move between */
  single: boolean;
  seconds: number;
  /** Left of the footer: the topic and the difficulty */
  about: string;
  index: number;
  items: QuestionNavigatorItem[];
  finishLabel: string;
  pillRef: RefObject<HTMLButtonElement | null>;
  mainRef: RefObject<HTMLElement | null>;
  /** The question on the screen, for a screen reader */
  mainLabel?: string;
  calculatorOpen: boolean;
  referenceOpen: boolean;
  /** Highlighting is on; undefined when there is no passage */
  highlighting?: boolean;
  /** The height of the calculator or the reference sheet on the bottom bar */
  dock: number;
  onToggleHighlighting: () => void;
  onToggleCalculator: () => void;
  onToggleReference: () => void;
  onSelect: (index: number) => void;
  /** Goes to a random question of a level */
  onRandom: QuestionNavigatorProps["onRandom"];
  /** Questions without an end: no total to show */
  nextLevel: QuestionNavigatorProps["nextLevel"];
  onFinish: () => void;
  onExit: () => void;
  /** An answer was checked, or left behind */
  answered: boolean;
  /** Whether the skill's lesson is open; undefined when it has none */
  lessonOpen?: boolean;
  onToggleLesson: () => void;
  /** One more thing beside Directions */
  help?: ReactNode;
  /** Check, Back and Next */
  actions: ReactNode;
  children: ReactNode;
}

/** The digital test's layout around a practice question: tools above, the question number and moves below */
export function TestFrame({
  title,
  section,
  single,
  seconds,
  about,
  index,
  items,
  finishLabel,
  pillRef,
  mainRef,
  mainLabel,
  calculatorOpen,
  referenceOpen,
  highlighting,
  dock,
  onToggleHighlighting,
  onToggleCalculator,
  onToggleReference,
  onSelect,
  onRandom,
  nextLevel,
  onFinish,
  onExit,
  answered,
  lessonOpen,
  onToggleLesson,
  help,
  actions,
  children,
}: TestFrameProps) {
  const [directions, setDirections] = useState(false);
  const [clockHidden, setClockHidden] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const directionsRef = useRef<HTMLButtonElement>(null);

  const closeDirections = () => {
    setDirections(false);
    directionsRef.current?.focus();
  };

  useEffect(() => {
    if (!directions) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeDirections();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [directions]);

  return (
    <div className="app theme-auto a-test" style={{ ["--dock" as string]: `${dock}px` }}>
      <header className="a-test-top">
        <div className="a-test-name">
          <h1>
            <TestTitle title={title} />
          </h1>
          <div className="a-test-help">
            <button
              ref={directionsRef}
              type="button"
              className="a-test-directions"
              aria-expanded={directions}
              aria-controls="practice-directions"
              onClick={() => {
                setDirections(!directions);
                if (lessonOpen) onToggleLesson();
              }}
            >
              Directions
              {directions ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
            </button>
            {lessonOpen !== undefined && (
              <button
                type="button"
                className="a-test-directions"
                aria-expanded={lessonOpen}
                aria-controls="practice-lesson"
                onClick={() => {
                  setDirections(false);
                  onToggleLesson();
                }}
              >
                <span>How to solve</span>
                {lessonOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
              </button>
            )}
            {help}
          </div>
        </div>

        <div className="a-test-clock">
          {clockHidden ? (
            <span>
              <Clock size={22} strokeWidth={2} aria-hidden="true" />
              <span className="sr-only">Clock hidden</span>
            </span>
          ) : (
            <span className="a-num" role="timer" aria-label="Time on this question">
              {formatClock(seconds)}
            </span>
          )}
          <button type="button" aria-label={clockHidden ? "Show clock" : "Hide clock"} onClick={() => setClockHidden(!clockHidden)}>
            {clockHidden ? "Show" : "Hide"}
          </button>
        </div>

        <div className="a-test-tools">
          {highlighting !== undefined && (
            <ToolButton icon={Highlighter} word="Highlights" pressed={highlighting} onClick={onToggleHighlighting} />
          )}
          {section === "math" && (
            <>
              <ToolButton icon={Calculator} word="Calculator" pressed={calculatorOpen} onClick={onToggleCalculator} />
              <ToolButton icon={BookOpen} word="Reference" pressed={referenceOpen} onClick={onToggleReference} />
            </>
          )}
          <ToolButton icon={LogOut} word="Exit" name="Exit practice" onClick={onExit} />
        </div>

        {directions && (
          <section id="practice-directions" className="a-test-sheet" aria-label="Directions">
            <button type="button" className="a-icon-btn" aria-label="Close directions" onClick={closeDirections}>
              <X size={18} aria-hidden="true" />
            </button>
            <p>
              {section === "rw"
                ? "Read the passage, then choose the best answer to the question."
                : "Solve the problem, then choose the best answer or type your own. You can use the calculator and the reference sheet."}
            </p>
            <p>
              Press Check to see if you were right, and why.
              {!single && " You can also go on with Next: answers you didn't check are graded when you finish or leave."}
            </p>
            {section === "rw" && <p>Select words in the passage to highlight them or add a note.</p>}
          </section>
        )}
      </header>
      <WelcomeLine answered={answered} />

      <main ref={mainRef} id="main" className="a-test-main" aria-label={mainLabel}>
        {children}
      </main>

      <footer className="a-test-foot">
        <span className="a-test-about">{about}</span>
        {!single && (
          <div className="a-test-place">
            <button
              ref={pillRef}
              type="button"
              className="a-test-pill a-num"
              aria-label={`Question ${index + 1}${nextLevel ? "" : ` of ${items.length}`}`}
              aria-expanded={listOpen}
              aria-controls="practice-questions"
              onClick={() => setListOpen(!listOpen)}
            >
              {nextLevel ? (
                `Question ${index + 1}`
              ) : (
                <>
                  <span>Question </span>
                  {index + 1} of {items.length}
                </>
              )}
              {listOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
            </button>
            <QuestionNavigator
              id="practice-questions"
              isOpen={listOpen}
              currentIndex={index}
              items={items}
              doneLabel={finishLabel}
              onSelectQuestion={onSelect}
              onRandom={onRandom}
              nextLevel={nextLevel}
              onGoToCheckYourWork={onFinish}
              onClose={() => setListOpen(false)}
              triggerRef={pillRef}
            />
          </div>
        )}
        <div className="a-test-actions">{actions}</div>
      </footer>
    </div>
  );
}
