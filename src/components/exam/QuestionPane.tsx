import type { Question, RunType } from "../../data/schemas/question-schema";
import { GridInInput } from "./GridInInput";
import { MathText } from "./MathText";
import { McqOptions } from "./McqOptions";
import { MiniRunHint } from "./MiniRunHint";
import { QuestionStrip } from "./QuestionStrip";
import { ReportQuestion } from "../practice/ReportQuestion";

export interface QuestionPaneProps {
  runType: RunType;
  question: Question;
  questionNumber: number;
  answer: string | null;
  disabled: boolean;
  flagged: boolean;
  crossOutMode: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  canUndoCrossOut: boolean;
  dismissedHints: string[];
  tipsSkipped: boolean;
  onAnswerChange: (value: string | null) => void;
  onToggleFlag: () => void;
  onToggleCrossOutMode: () => void;
  onToggleCrossOutChoice: (choiceId: "A" | "B" | "C" | "D") => void;
  onUndoCrossOut: () => void;
  onDismissHint: (questionId: string) => void;
  onSkipTips: () => void;
}

export function QuestionPane({
  runType,
  question,
  questionNumber,
  answer,
  disabled,
  flagged,
  crossOutMode,
  crossedOutChoices,
  canUndoCrossOut,
  dismissedHints,
  tipsSkipped,
  onAnswerChange,
  onToggleFlag,
  onToggleCrossOutMode,
  onToggleCrossOutChoice,
  onUndoCrossOut,
  onDismissHint,
  onSkipTips,
}: QuestionPaneProps) {
  return (
    <>
      <QuestionStrip
        number={questionNumber}
        heading="h2"
        marked={flagged}
        onToggleMark={onToggleFlag}
        crossOut={
          question.type === "mcq"
            ? { on: crossOutMode, onToggle: onToggleCrossOutMode, onUndo: canUndoCrossOut ? onUndoCrossOut : undefined }
            : undefined
        }
        disabled={disabled}
      />

      {/* Intro tour contextual hint */}
      <MiniRunHint
        runType={runType}
        questionId={question.id}
        dismissedHints={dismissedHints}
        tipsSkipped={tipsSkipped}
        disabled={disabled}
        onDismissHint={onDismissHint}
        onSkipTips={onSkipTips}
      />

      {/* Prompt */}
      <div className="a-test-prompt font-reading">
        <MathText text={question.prompt} />
      </div>

      {/* Answer Input */}
      {question.type === "mcq" ? (
        <McqOptions
          questionId={question.id}
          choices={question.choices}
          selectedChoiceId={answer}
          disabled={disabled}
          crossOutMode={crossOutMode}
          crossedOutChoices={crossedOutChoices}
          onSelect={(choiceId) => onAnswerChange(choiceId)}
          onToggleCrossOut={onToggleCrossOutChoice}
        />
      ) : (
        <GridInInput
          questionId={question.id}
          value={answer}
          disabled={disabled}
          onChange={onAnswerChange}
        />
      )}

      <ReportQuestion questionId={question.id} />
    </>
  );
}
