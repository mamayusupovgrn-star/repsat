import { useLayoutEffect, type ReactNode } from "react";
import { QUESTION_TITLE_ID } from "./QuestionStrip";
import type { PanelPlace } from "../tools/FloatingPanel";
import { useDivider } from "./useDivider";

export interface SplitPaneProps {
  /** Changes with the question, so each one opens at its top */
  id: string;
  /** The passage or the figure; without one the question has the page to itself */
  left?: ReactNode;
  leftLabel?: string;
  right: ReactNode;
  /** The open calculator, which the question moves out from under */
  beside?: PanelPlace | null;
}

/** As .a-test-pane > * in app.css */
const COLUMN = 720;
/** Less than this is no room at all: the calculator then lies over the question and can be dragged */
const LEAST_ROOM = 400;
/** Two columns need this much; with less, the figure goes above its question */
const ROOM_FOR_TWO = 1000;

/** The larger free side of the window next to the calculator, or null when the question can stay where it is */
function roomBeside(panel: PanelPlace | null | undefined, split: boolean) {
  if (!panel) return null;
  const { left, right, windowWidth } = panel;
  const covered = right > (windowWidth - COLUMN) / 2 && left < (windowWidth + COLUMN) / 2;
  if (!split && !covered) return null;
  const onLeft = left >= windowWidth - right;
  const room = onLeft ? left : windowWidth - right;
  if (room < LEAST_ROOM) return null;
  return { room, margin: onLeft ? { marginRight: windowWidth - left } : { marginLeft: right } };
}

/** The two halves of a question, with a divider that moves. Phones show one above the other. */
export function SplitPane({ id, left, leftLabel, right, beside }: SplitPaneProps) {
  const { containerRef, leftPercent, dividerProps } = useDivider();
  const split = Boolean(left);
  const place = roomBeside(beside, split);
  const stacked = split && place !== null && place.room < ROOM_FOR_TWO;

  // Stacked, the two scroll together, and stay when the question changes
  useLayoutEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [id, containerRef]);

  return (
    <div
      ref={containerRef}
      className="a-test-body"
      data-split={split}
      data-stacked={stacked}
      style={{ ["--left" as string]: `${leftPercent}%`, ...place?.margin }}
    >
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
