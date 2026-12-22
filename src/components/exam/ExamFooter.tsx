import { useRef } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Flag } from "lucide-react";
import { feedbackPath } from "../../config/site";
import {
  QuestionNavigator,
  type QuestionNavigatorItem,
} from "./QuestionNavigator";

export interface ExamFooterProps {
  currentIndex: number;
  totalQuestions: number;
  isLocked: boolean;
  navigatorOpen: boolean;
  navigatorItems: QuestionNavigatorItem[];
  onToggleNavigator: () => void;
  onCloseNavigator: () => void;
  onSelectQuestion: (index: number) => void;
  onGoToCheckYourWork: () => void;
  onBack: () => void;
  onNext: () => void;
  /** The question on screen, so a report about it arrives with its ID */
  questionId?: string;
}

const NAVIGATOR_POPOVER_ID = "question-navigator-popover";

export function ExamFooter({
  currentIndex,
  totalQuestions,
  isLocked,
  navigatorOpen,
  navigatorItems,
  onToggleNavigator,
  onCloseNavigator,
  onSelectQuestion,
  onGoToCheckYourWork,
  onBack,
  onNext,
  questionId,
}: ExamFooterProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentNumber = currentIndex + 1;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex >= totalQuestions - 1;

  return (
    <footer className="sticky bottom-[var(--host-badge)] z-20 w-full ui-glass-chrome px-4 py-2.5 md:px-6">
      <div className="mx-auto flex min-h-[40px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4">
        {/* Left: Report an issue */}
        <div className="flex items-center md:justify-self-start">
          <a
            href={feedbackPath(questionId)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-none text-[14px] font-medium text-[var(--ink)] no-underline hover:text-[var(--accent)] hover:underline md:min-h-[40px]"
          >
            <Flag
              size={18}
              strokeWidth={2}
              className="shrink-0 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>Report an issue</span>
          </a>
        </div>

        {/* Center: Question X of N + QuestionNavigator Popover */}
        <div className="relative md:justify-self-center">
          <button
            ref={triggerRef}
            type="button"
            aria-label={`Question ${currentNumber} of ${totalQuestions}`}
            aria-expanded={navigatorOpen}
            aria-controls={NAVIGATOR_POPOVER_ID}
            disabled={isLocked}
            onClick={onToggleNavigator}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-none ui-btn-secondary px-4 py-2 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px]"
          >
            <span>
              Question {currentNumber} of {totalQuestions}
            </span>
            {navigatorOpen ? (
              <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
              <ChevronUp size={16} strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          <QuestionNavigator
            id={NAVIGATOR_POPOVER_ID}
            isOpen={navigatorOpen && !isLocked}
            currentIndex={currentIndex}
            items={navigatorItems}
            onSelectQuestion={onSelectQuestion}
            onGoToCheckYourWork={onGoToCheckYourWork}
            onClose={onCloseNavigator}
            triggerRef={triggerRef}
          />
        </div>

        {/* Right: Back + Next / Check Your Work */}
        <div className="flex items-center justify-end gap-2 md:justify-self-end">
          <button
            type="button"
            disabled={isFirst || isLocked}
            onClick={onBack}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-none ui-btn-secondary px-3.5 py-2 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px]"
          >
            <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={onNext}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-none ui-btn-primary px-4 py-2 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[40px]"
          >
            <span>{isLast ? "Check Your Work" : "Next"}</span>
            <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
