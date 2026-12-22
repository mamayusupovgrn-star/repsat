import { TOTAL_QUESTION_COUNT } from "../../data/catalog";


// The five questions students ask first; storage, pausing, devices and
// feedback are answered on the Privacy page, timing section, hero and footer.
const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: "Is this the official SAT?",
    a: "No. Repset is an independent practice tool and isn't affiliated with the College Board. Use it alongside Bluebook, which has the official practice tests.",
  },
  {
    q: "Do I need an account?",
    a: "No. Open the page and start a set. There's nothing to download and nothing to pay.",
  },
  {
    q: "Are these real SAT questions?",
    a: `No. All ${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} questions are original, written for Repset to follow the published mix of topics and difficulty.`,
  },
  {
    q: "Is it adaptive like the real test?",
    a: "No. Every practice test is a fixed set of questions. The real test picks your second module from how you did on the first; Repset doesn't.",
  },
  {
    q: "What does the score mean?",
    a: "It's raw practice accuracy: how many you got right out of the total. It isn't an official SAT score and doesn't predict one.",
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
            <strong>{item.q}</strong>
            {item.a}
          </p>
        ))}
      </div>
    </section>
  );
}
