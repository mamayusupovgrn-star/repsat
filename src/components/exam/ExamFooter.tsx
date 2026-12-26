import { useRef } from "react";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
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
  /** The topic, on the left */
  about?: string;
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
  about,
}: ExamFooterProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentNumber = currentIndex + 1;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex >= totalQuestions - 1;

  return (
    <footer className="a-test-foot">
      <span className="a-test-about">{about}</span>
      <div className="a-test-place">
        <button
          ref={triggerRef}
          type="button"
          className="a-test-pill a-num"
          aria-label={`Question ${currentNumber} of ${totalQuestions}`}
          aria-expanded={navigatorOpen}
          aria-controls={NAVIGATOR_POPOVER_ID}
          disabled={isLocked}
          onClick={onToggleNavigator}
        >
          <span>Question </span>
          {currentNumber} of {totalQuestions}
          {navigatorOpen ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronUp size={16} aria-hidden="true" />}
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
      <div className="a-test-actions">
        <button type="button" className="a-test-btn a-test-btn-main" disabled={isFirst || isLocked} onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Back</span>
        </button>
        <button type="button" className="a-test-btn a-test-btn-main" disabled={isLocked} onClick={onNext}>
          {isLast ? "Check Your Work" : "Next"}
        </button>
      </div>
    </footer>
  );
}
