import { ChevronDown } from "lucide-react";
import type { Lesson } from "../../data/lessons";
import { MathText } from "../exam/MathText";

/** The lesson itself, the same over a question and on its own page */
export function LessonText({ lesson, heading: Heading }: { lesson: Lesson; heading: "h2" | "h3" }) {
  const { steps, table, example, trap } = lesson;
  return (
    <div className="a-lesson">
      <ol className="a-lesson-steps">
        {steps.map((step) => (
          <li key={step}>
            <MathText text={step} />
          </li>
        ))}
      </ol>

      <section className="a-lesson-try">
        <Heading>Try it on this one</Heading>
        <p className="font-reading">
          <MathText text={example.text} />
        </p>
        {example.choices && (
          <ul className="font-reading" data-long={example.choices.some((choice) => choice.length > 18) || undefined}>
            {example.choices.map((choice) => (
              <li key={choice}>
                <MathText text={choice} />
              </li>
            ))}
          </ul>
        )}
        <details>
          <summary>
            Show the answer
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>
            <strong>
              <MathText text={example.answer} />
            </strong>
          </p>
          <p>
            <MathText text={example.why} />
          </p>
        </details>
      </section>

      <section>
        <Heading>
          <MathText text={table.title} />
        </Heading>
        <dl>
          {table.rows.map(([name, meaning]) => (
            <div key={name}>
              <dt>
                <MathText text={name} />
              </dt>
              <dd>
                <MathText text={meaning} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <Heading>The usual trap</Heading>
        <p>
          <MathText text={trap} />
        </p>
      </section>
    </div>
  );
}
