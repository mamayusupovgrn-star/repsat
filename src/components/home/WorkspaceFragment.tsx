import { Flag, X } from "lucide-react";
import { getQuestionBank } from "../../data/questions";
import type { HighlightRecord } from "../../engine/highlight-engine";
import { PassagePane } from "../exam/PassagePane";
import { QuestionPane } from "../exam/QuestionPane";

const NOOP = () => {};

const question = getQuestionBank("rw").questions[0];
const passage = question.passage ?? "";

function highlightFor(
  phrase: string,
  color: HighlightRecord["color"],
  note = "",
): HighlightRecord[] {
  const start = passage.indexOf(phrase);
  if (start < 0) return [];
  return [
    {
      id: `demo-${color}`,
      questionId: question.id,
      startOffset: start,
      endOffset: start + phrase.length,
      color,
      note,
    },
  ];
}

const DEMO_HIGHLIGHTS: HighlightRecord[] = [
  ...highlightFor("steady crackling sounds", "yellow"),
  ...highlightFor("snapping shrimp", "pink"),
  ...highlightFor("the acoustic signal became more pronounced", "blue"),
];

/**
 * A real, inert crop of the Reading & Writing workspace, built from the same
 * PassagePane and QuestionPane the exam uses. Decorative for assistive tech:
 * the surrounding copy carries the meaning.
 */
export function WorkspaceFragment() {
  return (
    <div className="h-frame theme-light" data-ui aria-hidden="true" inert>
      <div className="h-frame-bar">
        <div className="flex items-center gap-3">
          <span>Reading &amp; Writing Module</span>
          <span className="h-frame-tool h-frame-hide-sm">Directions</span>
        </div>
        <span className="h-frame-timer">24:37</span>
        <div className="flex items-center gap-2">
          <span className="h-frame-tool h-frame-hide-sm">Hide</span>
          <span className="h-frame-tool">
            <X size={14} strokeWidth={2.5} />
            Exit Test
          </span>
        </div>
      </div>

      <div className="h-frame-body">
        <div className="h-frame-pane">
          <PassagePane
            questionId={question.id}
            passage={passage}
            enableHighlights
            highlights={DEMO_HIGHLIGHTS}
          />
        </div>
        <div className="h-frame-pane">
          <QuestionPane
            runType="rw"
            question={question}
            questionNumber={1}
            answer={null}
            disabled={false}
            flagged
            crossOutMode
            crossedOutChoices={["D"]}
            canUndoCrossOut
            dismissedHints={[]}
            tipsSkipped
            onAnswerChange={NOOP}
            onToggleFlag={NOOP}
            onToggleCrossOutMode={NOOP}
            onToggleCrossOutChoice={NOOP}
            onUndoCrossOut={NOOP}
            onDismissHint={NOOP}
            onSkipTips={NOOP}
          />
        </div>
      </div>

      <div className="h-frame-foot">
        <span className="h-frame-hide-sm text-[var(--ink-soft)]">
          Report an issue
        </span>
        <span className="inline-flex items-center gap-2">
          <Flag size={14} strokeWidth={2.5} />
          Question 1 of 27
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="px-3 py-1.5 text-[var(--ink-soft)]">Back</span>
          <span className="bg-[var(--navy)] px-4 py-1.5 text-white">Next</span>
        </span>
      </div>
    </div>
  );
}
