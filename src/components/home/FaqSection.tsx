import type { ReactNode } from "react";
import { FEEDBACK_FORM_URL } from "../../config/site";

const FAQ_ITEMS: Array<{ q: string; a: ReactNode }> = [
  {
    q: "Is this the official SAT?",
    a: "No. RepSAT is an independent practice tool and isn't affiliated with the College Board. Use it alongside Bluebook, which has the official practice tests.",
  },
  {
    q: "Do I need an account?",
    a: "No. Open the page and start a run. There's nothing to download and nothing to pay.",
  },
  {
    q: "Where is my progress saved?",
    a: "Only in this browser, on this device. Your unfinished run and your last 10 completed runs stay here; clearing your browser data erases them.",
  },
  {
    q: "What does the score mean?",
    a: "It's raw practice accuracy: how many you got right out of the total. It isn't an official SAT score and doesn't predict one.",
  },
  {
    q: "Can I pause a timed run?",
    a: "No. The clock runs to a fixed deadline even if you close the tab. Pick Untimed Mode if you'd rather go at your own pace.",
  },
  {
    q: "Are these real SAT questions?",
    a: "No. All 49 questions are original, written for RepSAT to follow the published mix of topics and difficulty.",
  },
  {
    q: "Is it adaptive like the real test?",
    a: "No. Each module is a fixed set of questions: a module-length practice run, not a full adaptive section.",
  },
  {
    q: "Which device works best?",
    a: "A desktop or tablet, where the passage and the question sit side by side. Phones get a single-column layout.",
  },
  {
    q: "Is there a graphing calculator?",
    a: "Not yet. The Math module has a scientific calculator and a reference sheet.",
  },
  {
    q: "Found a mistake in a question?",
    a: (
      <>
        Tell us through the{" "}
        <a
          href={FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="h-link"
        >
          feedback form
        </a>
        . It&rsquo;s anonymous; include the question ID if you can.
      </>
    ),
  },
];

export function FaqSection() {
  return (
    <section aria-labelledby="faq-heading" className="h-grid h-wrap h-faq">
      <h2 id="faq-heading" className="h-head" data-reveal>
        Questions
      </h2>
      <div className="h-faq-text">
        {FAQ_ITEMS.map((item, index) => (
          <p
            key={item.q}
            data-reveal
            style={{ "--i": index % 4 } as React.CSSProperties}
          >
            <strong>{item.q}</strong> {item.a}
          </p>
        ))}
      </div>
    </section>
  );
}
