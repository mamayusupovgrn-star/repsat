import { Flag } from "lucide-react";
import type { Question, RunType } from "../../data/schemas/question-schema";

export interface CheckYourWorkScreenProps {
  runType: RunType;
  questions: Question[];
  attempts: Record<string, { answer: string | null; flagged: boolean }>;
  disabled: boolean;
  onSelectQuestion: (index: number) => void;
}

/** The last look before a module is submitted. Back and Submit are in the test's bottom bar (ExamRunPage). */
export function CheckYourWorkScreen({ runType, questions, attempts, disabled, onSelectQuestion }: CheckYourWorkScreenProps) {
  const items = questions.map(({ id }) => ({
    id,
    answered: Boolean(attempts[id]?.answer?.trim()),
    flagged: attempts[id]?.flagged ?? false,
  }));
  const blank = items.filter((item) => !item.answered).length;

  return (
    <section aria-labelledby="check-your-work-heading" className="c-check ui-reveal ui-stagger-0">
      <h2 id="check-your-work-heading">Check Your Work</h2>
      <p>You can still change any answer. Choose a number to go back to that question.</p>

      <div className="c-card">
        <div className="c-head">
          <h3>Questions</h3>
          <p className="v-legend">
            <span>
              <i className="v-tile" data-answered="false" aria-hidden="true" />
              <span>{`Not answered ${blank}`}</span>
            </span>
            <span>
              <i className="v-flag" aria-hidden="true">
                <Flag size={10} strokeWidth={2.5} />
              </i>
              <span>{`Marked ${items.filter((item) => item.flagged).length}`}</span>
            </span>
          </p>
        </div>
        <ol className="v-map" aria-label="Questions">
          {items.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                className="v-tile a-num"
                data-answered={item.answered}
                disabled={disabled}
                aria-label={`Question ${i + 1}, ${item.answered ? "Answered" : "Unanswered"}${item.flagged ? ", Marked for review" : ""}`}
                onClick={() => onSelectQuestion(i)}
              >
                {i + 1}
                {item.flagged && (
                  <span className="v-flag" aria-hidden="true">
                    <Flag size={10} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {blank > 0 && runType !== "intro" && <p>A wrong answer costs nothing on the SAT, so a guess is better than a blank.</p>}
    </section>
  );
}
