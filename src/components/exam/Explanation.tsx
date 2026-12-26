import { MathText } from "./MathText";

/** Where a sentence starts on wrong choices: "Choice A is incorrect" or "Choices A and C are incorrect" */
const NEXT_CHOICE = /([.!?]["')]*)\s+(?=Choice [A-D] is incorrect|Choices [A-D]\b)/g;

/** Why the answer is right, then what is wrong with each other choice */
export const explanationParts = (text: string) => text.replace(NEXT_CHOICE, "$1\n\n").split("\n\n");

export function Explanation({ text }: { text: string }) {
  return (
    <>
      {explanationParts(text).map((part, i) => (
        <p key={i} className="explain-part">
          <MathText text={part} />
        </p>
      ))}
    </>
  );
}
