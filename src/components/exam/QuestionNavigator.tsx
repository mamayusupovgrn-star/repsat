import { useEffect, useId, useRef, useState } from "react";
import { Flag, Shuffle, X } from "lucide-react";
import { DIFFICULTY, LEVELS } from "../practice/difficulty";

type Level = (typeof LEVELS)[number];

export interface QuestionNavigatorItem {
  id: string;
  number: number;
  answered: boolean;
  flagged: boolean;
  /** Practice only: how a checked answer turned out */
  result?: "correct" | "incorrect";
  /** Skill practice only: the list then shows one level at a time */
  level?: Level;
}

export interface QuestionNavigatorProps {
  id: string;
  isOpen: boolean;
  currentIndex: number;
  items: QuestionNavigatorItem[];
  onSelectQuestion: (index: number) => void;
  onGoToCheckYourWork: () => void;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  doneLabel?: string;
  /** Skill practice only: goes to a question of this level that has no answer yet */
  onRandom?: (level: Level) => void;
  /** Random practice only: the level of the questions to come */
  nextLevel?: { value?: Level; left: Record<Level, number>; onChange: (level?: Level) => void };
}

export function QuestionNavigator({
  id,
  isOpen,
  currentIndex,
  items,
  onSelectQuestion,
  onGoToCheckYourWork,
  onClose,
  triggerRef,
  doneLabel = "Go to Check Your Work",
  onRandom,
  nextLevel,
}: QuestionNavigatorProps) {
  const headingId = useId();
  const [picked, setPicked] = useState<Level>();
  const popoverRef = useRef<HTMLDivElement>(null);
  const currentTileRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    currentTileRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (e.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      e.preventDefault();
      onCloseRef.current();
      triggerRef.current?.focus();
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        !(triggerRef.current && triggerRef.current.contains(target))
      ) {
        onCloseRef.current();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
      // Opened again, it starts from the level of the question on the screen
      setPicked(undefined);
    };
  }, [isOpen, triggerRef]);

  if (!isOpen) {
    return null;
  }

  const level = picked ?? items[currentIndex]?.level;
  const shown = items.filter((item) => item.level === level);
  const count = (test: (item: QuestionNavigatorItem) => unknown) => shown.filter(test).length;
  const blank = count((item) => !item.answered);
  const marked = count((item) => item.flagged);
  const right = count((item) => item.result === "correct");
  const wrong = count((item) => item.result === "incorrect");
  const unchecked = count((item) => item.answered && !item.result);

  return (
    <div id={id} ref={popoverRef} role="dialog" aria-labelledby={headingId} className="v-pop q-list">
      <div className="c-head">
        <h2 id={headingId}>Questions</h2>
        <p className="v-legend">
          {right > 0 && (
            <span>
              <i className="v-tile" data-outcome="correct" aria-hidden="true" />
              <span>{`Right ${right}`}</span>
            </span>
          )}
          {wrong > 0 && (
            <span>
              <i className="v-tile" data-outcome="incorrect" aria-hidden="true" />
              <span>{`Wrong ${wrong}`}</span>
            </span>
          )}
          {/* Practice: filled in, but not checked yet */}
          {right + wrong > 0 && unchecked > 0 && (
            <span>
              <i className="v-tile" data-answered="true" aria-hidden="true" />
              <span>{`Answered ${unchecked}`}</span>
            </span>
          )}
          <span>
            <i className="v-tile" data-answered="false" aria-hidden="true" />
            <span>{`Not answered ${blank}`}</span>
          </span>
          <span>
            <i className="v-flag" aria-hidden="true">
              <Flag size={10} strokeWidth={2.5} />
            </i>
            <span>{`Marked ${marked}`}</span>
          </span>
        </p>
        <button
          type="button"
          className="a-icon-btn"
          aria-label="Close question list"
          onClick={() => {
            onClose();
            triggerRef.current?.focus();
          }}
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {level && (
        <div className="v-switch" role="group" aria-label="Difficulty">
          {LEVELS.map((one) => {
            const all = items.filter((item) => item.level === one);
            return (
              <button key={one} type="button" aria-pressed={one === level} disabled={all.length === 0} onClick={() => setPicked(one)}>
                {DIFFICULTY[one]} <small>{all.length}</small>
                {all.some((item) => item.flagged) && (
                  <>
                    <i className="v-flag" aria-hidden="true" />
                    <span className="sr-only">, with a question marked for review</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      )}

      {nextLevel && (
        <div className="q-next">
          <p id={`${headingId}-next`}>Next questions</p>
          <div className="v-switch" role="group" aria-labelledby={`${headingId}-next`}>
            {[undefined, ...LEVELS].map((one) => (
              <button
                key={one ?? "any"}
                type="button"
                aria-pressed={one === nextLevel.value}
                disabled={one && nextLevel.left[one] === 0}
                onClick={() => {
                  nextLevel.onChange(one);
                  onClose();
                }}
              >
                {one ? DIFFICULTY[one] : "Any"}
              </button>
            ))}
          </div>
        </div>
      )}

      <ol key={level} className="v-map" aria-label="Questions">
        {items.map((item, idx) => {
          if (item.level !== level) return null;
          const isCurrent = idx === currentIndex;
          const state = item.result
            ? { correct: "Correct", incorrect: "Incorrect" }[item.result]
            : item.answered
              ? "Answered"
              : "Unanswered";
          return (
            <li key={item.id}>
              <button
                ref={isCurrent ? currentTileRef : undefined}
                type="button"
                className="v-tile a-num"
                data-outcome={item.result}
                data-answered={item.result ? undefined : item.answered}
                aria-label={`Question ${item.number}, ${state}${isCurrent ? ", Current" : ""}${item.flagged ? ", Marked for review" : ""}`}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => {
                  onSelectQuestion(idx);
                  onClose();
                  // The question already shown: no new screen takes the focus
                  if (isCurrent) triggerRef.current?.focus();
                }}
              >
                {item.number}
                {item.flagged && (
                  <span className="v-flag" aria-hidden="true">
                    <Flag size={10} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="q-actions">
        {level && onRandom && (
          <button
            type="button"
            className="a-test-btn a-test-btn-main"
            aria-label={`Random ${level} question`}
            // The question on the screen is not one to go to
            disabled={items.every((item, idx) => item.level !== level || idx === currentIndex || item.answered || item.result)}
            onClick={() => {
              onRandom(level);
              onClose();
            }}
          >
            <Shuffle size={16} strokeWidth={2.2} aria-hidden="true" />
            Random {level}
          </button>
        )}
        <button
          type="button"
          className="a-test-btn"
          onClick={() => {
            onGoToCheckYourWork();
            onClose();
          }}
        >
          {doneLabel}
        </button>
      </div>
    </div>
  );
}
