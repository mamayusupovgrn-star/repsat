import type { ReactNode } from "react";
import { QUESTION_TITLE_ID } from "./QuestionStrip";
import { useDivider } from "./useDivider";

export interface SplitPaneProps {
  /** Changes with the question, so each one opens at its top */
  id: string;
  /** The passage or the figure; without one the question has the page to itself */
  left?: ReactNode;
  leftLabel?: string;
  right: ReactNode;
}

/** The two halves of a question, with a divider that moves. Phones show one above the other. */
export function SplitPane({ id, left, leftLabel, right }: SplitPaneProps) {
  const { containerRef, leftPercent, dividerProps } = useDivider();
  const split = Boolean(left);

  return (
    <div ref={containerRef} className="a-test-body" data-split={split} style={{ ["--left" as string]: `${leftPercent}%` }}>
      {split && (
        <>
          <section key={`left-${id}`} className="a-test-pane" aria-label={leftLabel} tabIndex={0}>
            {left}
          </section>
          <div {...dividerProps} className="a-test-divider">
            <span aria-hidden="true" />
          </div>
        </>
      )}
      <section key={id} className="a-test-pane a-test-question" aria-labelledby={QUESTION_TITLE_ID} tabIndex={-1}>
        {right}
      </section>
    </div>
  );
}
