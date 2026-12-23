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
    a: "The full practice test is: your first module decides whether the second is harder or easier, like the real SAT. Single modules are fixed sets of questions.",
  },
  {
    q: "What does the score mean?",
    a: "It's an estimate of your SAT section score, from 200 to 800, based on how many you got right and the score tables the College Board prints for its practice tests. It isn't an official score, and yours can be higher or lower.",
  },
];

export function FaqSection() {
  return (
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="a-section-title">
        Questions
      </h2>
      {FAQ_ITEMS.map((item) => (
        <div key={item.q}>
          <h3>{item.q}</h3>
          <p>{item.a}</p>
        </div>
      ))}
    </section>
  );
}
