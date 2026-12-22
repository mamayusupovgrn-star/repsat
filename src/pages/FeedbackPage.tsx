import { type FormEvent, useId, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { usePageMeta } from "../components/app/usePageMeta";

const TOPICS = ["Something isn't working", "A question looks wrong", "An idea", "Something else"] as const;

/**
 * Sent to Netlify Forms, which needs no server of ours. Netlify learns the form from public/__forms.html
 * when the site is published: a field added here must be added there, or its answers are dropped.
 */
export function FeedbackPage() {
  usePageMeta("Send feedback");
  const [params] = useSearchParams();
  const question = params.get("question") ?? "";
  const id = useId();
  const [stage, setStage] = useState<"writing" | "sending" | "sent">("writing");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (!String(fields.get("message") ?? "").trim()) {
      setError("Write your message first.");
      return;
    }
    setStage("sending");
    setError("");
    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        // The only encoding Netlify reads: a JSON body would be dropped without an error
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(Array.from(fields, ([name, value]) => [name, String(value)])).toString(),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setStage("sent");
    } catch {
      // The form stays on screen with everything typed still in it
      setStage("writing");
      setError("Couldn't send your message. Check your connection and try again.");
    }
  }

  return (
    <div className="a-page a-account">
      <div className="a-page-head">
        <div>
          <h1 className="a-h1">Send feedback</h1>
          <p className="a-lede">A wrong answer, something broken, or an idea: say it here. No sign-in needed.</p>
        </div>
      </div>

      {stage === "sent" ? (
        <section className="a-card a-account-card" role="status">
          <h2 className="a-h2">Thanks. Your message was sent.</h2>
          <p className="a-sub">Reports like yours are how Repset gets fixed.</p>
          <div className="a-backup-actions">
            <Link to="/practice" className="a-btn a-btn-primary">
              Back to practice
            </Link>
          </div>
        </section>
      ) : (
        <section className="a-card a-account-card" aria-label="Feedback form">
          <form className="a-account-form a-feedback-form" name="feedback" method="POST" onSubmit={(event) => void submit(event)}>
            <input type="hidden" name="form-name" value="feedback" />
            {/* A trap for spam robots, which fill in every field: people never see it */}
            <p hidden>
              <label>
                Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
              </label>
            </p>

            <label className="a-account-label" htmlFor={`${id}-topic`}>
              What is it about?
            </label>
            <select id={`${id}-topic`} name="topic" className="rs-input" defaultValue={question ? TOPICS[1] : TOPICS[0]}>
              {TOPICS.map((topic) => (
                <option key={topic}>{topic}</option>
              ))}
            </select>

            <label className="a-account-label" htmlFor={`${id}-question`}>
              Question ID (optional)
            </label>
            <input id={`${id}-question`} name="question" className="rs-input" defaultValue={question} maxLength={80} autoComplete="off" />

            <label className="a-account-label" htmlFor={`${id}-message`}>
              Your message
            </label>
            <textarea id={`${id}-message`} name="message" className="rs-input" required maxLength={4000} rows={6} />

            <label className="a-account-label" htmlFor={`${id}-email`}>
              Email (optional, only if you want a reply)
            </label>
            <input id={`${id}-email`} name="email" type="email" className="rs-input" autoComplete="email" maxLength={254} />

            <div className="a-backup-actions">
              <button type="submit" className="a-btn a-btn-primary" disabled={stage === "sending"}>
                {stage === "sending" ? "Sending…" : "Send feedback"}
              </button>
            </div>
          </form>
          {error && (
            <p className="a-account-error" role="alert">
              {error}
            </p>
          )}
          <p className="a-account-note">
            Your message is stored by Netlify, the site&apos;s host. <Link to="/privacy">Privacy</Link>
          </p>
        </section>
      )}
    </div>
  );
}
