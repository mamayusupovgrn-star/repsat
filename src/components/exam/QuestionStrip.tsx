import { Bookmark, Undo2 } from "lucide-react";

export interface QuestionStripProps {
  number: number;
  marked: boolean;
  onToggleMark: () => void;
  /** Left out for typed answers and once an answer is checked */
  crossOut?: { on: boolean; onToggle: () => void; onUndo?: () => void };
  disabled?: boolean;
}

/** Names the pane the question is in */
export const QUESTION_TITLE_ID = "question-title";

/** The bar over a question: its number, the bookmark and crossing out */
export function QuestionStrip({ number, marked, onToggleMark, crossOut, disabled }: QuestionStripProps) {
  return (
    <div className="a-test-strip">
      <h2 id={QUESTION_TITLE_ID} className="a-num" aria-label={`Question ${number}`}>
        {number}
      </h2>
      <button type="button" className="a-test-mark" aria-pressed={marked} disabled={disabled} onClick={onToggleMark}>
        <Bookmark size={17} strokeWidth={2} aria-hidden="true" />
        Mark for Review
      </button>
      {crossOut && (
        <div className="a-test-cross">
          {crossOut.onUndo && (
            <button type="button" className="a-test-undo" disabled={disabled} onClick={crossOut.onUndo}>
              <Undo2 size={15} strokeWidth={2} aria-hidden="true" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            className="a-test-abc"
            aria-label="Cross-Out Mode"
            title="Cross-Out Mode"
            aria-pressed={crossOut.on}
            disabled={disabled}
            onClick={crossOut.onToggle}
          >
            <s aria-hidden="true">ABC</s>
          </button>
        </div>
      )}
    </div>
  );
}
