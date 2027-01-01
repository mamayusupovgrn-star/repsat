import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Check, ChevronRight } from "lucide-react";
import { AccountSettings } from "../components/account/AccountSettings";
import { Welcome } from "../components/account/Welcome";
import { usePageMeta } from "../components/app/usePageMeta";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { feedbackPath } from "../config/site";
import { loadName } from "../progress/name";
import { loadWelcome } from "../progress/welcome";
import { EMAIL_SIGN_IN } from "../sync/config";
import {
  answerQuestion,
  deleteAccount,
  sendEmailCode,
  signInWithGoogle,
  signOut,
  signOutEverywhere,
  start,
  syncNow,
  verifyEmailCode,
} from "../sync/runtime";
import { isNetworkFailure, syncStatusLine } from "../sync/status";
import { useSync } from "../sync/useSync";

/** A failure in words a student can act on; the raw message stays out of the page */
function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/isn't set up|weren't signed out/.test(message)) return message;
  if (isNetworkFailure(message)) return "Couldn't reach the server. Check your connection and try again.";
  if (/email address|invalid format/i.test(message)) return "That doesn't look like an email address.";
  if (/expired|invalid/i.test(message)) return "That code didn't work. Check it, or ask for a new one.";
  if (/rate limit|security purposes|too many/i.test(message)) return "Too many tries. Wait a minute, then try again.";
  return "Something went wrong. Please try again.";
}

/** Google's own mark, in its own colors, as its sign-in rules ask */
function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.96 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  );
}

/** Two letters for the picture: the first and last name's, or the email's first */
function initials(name: string, email: string): string {
  const words = name.split(" ").filter(Boolean);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0] ?? email];
  return letters.map((word) => [...word][0] ?? "").join("").toUpperCase();
}

/** "Member since December 2026", from the day the sign-in service made the account */
function memberSince(since: string | null): string {
  const day = since ? new Date(since) : null;
  return day && !Number.isNaN(day.getTime()) ? `Member since ${day.toLocaleDateString("en-US", { month: "long", year: "numeric" })}` : "";
}

const HELP: Array<[string, string]> = [
  ["/about", "How it works"],
  [feedbackPath(), "Send feedback"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
];

/** Where to read more or say something, as the last group of the page */
function Help() {
  return (
    <ul className="a-set" aria-label="Help">
      {HELP.map(([to, label]) => (
        <li key={to}>
          <Link to={to} className="a-set-row">
            <span className="a-set-name">{label}</span>
            <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" className="a-set-chev" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A choice the student must make, shown in the page; focus moves to it so it is not missed */
function Panel({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="a-card a-account-card" aria-labelledby={titleId}>
      <h2 id={titleId} ref={heading} tabIndex={-1} className="a-h2">
        {title}
      </h2>
      <p className="a-sub">{body}</p>
      {children}
    </section>
  );
}

export function AccountPage() {
  const sync = useSync();
  const location = useLocation();
  const signInId = useId();
  const emailId = useId();
  const codeId = useId();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  /** "unsent": removing would lose practice the account doesn't have */
  const [signingOut, setSigningOut] = useState<"no" | "asking" | "unsent">("no");
  const [deleting, setDeleting] = useState(false);
  const [everywhere, setEverywhere] = useState(false);
  const [chosen, setChosen] = useState(loadName);
  const [welcoming, setWelcoming] = useState(false);
  // Only once the first save is back: a student who answered on another device has their answers by then.
  // Never over a question about this browser's practice, which has to be settled first.
  const unmet = sync.signedIn && sync.question === null && sync.lastSyncedAt !== null && loadWelcome()?.done === undefined;
  // Held on to while the questions are on screen: the last one marks them as done
  if (unmet && !welcoming) setWelcoming(true);
  if (!sync.signedIn && welcoming) setWelcoming(false);
  // Google sends a cancelled or failed sign-in back here with the reason in the address
  const [error, setError] = useState(() =>
    new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`).has("error") ? "Sign-in didn't finish. Try again." : "",
  );

  usePageMeta(sync.signedIn ? "Account" : "Sign in");

  // The sign-in code is loaded here, and nowhere else, for a browser that has never signed in
  useEffect(() => {
    if (sync.configured) void start({ force: true });
  }, [sync.configured]);

  async function attempt(action: () => Promise<void>): Promise<boolean> {
    setError("");
    setBusy(true);
    try {
      await action();
      return true;
    } catch (failure) {
      setError(explain(failure));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    if (await attempt(() => sendEmailCode(email.trim()))) setCodeSent(true);
  }

  function verifyCode(event: FormEvent) {
    event.preventDefault();
    void attempt(() => verifyEmailCode(email.trim(), code.trim()));
  }

  function leave(keepProgress: boolean) {
    const evenUnsent = signingOut === "unsent" && !keepProgress;
    setSigningOut("no");
    void attempt(async () => {
      const left = await (evenUnsent ? signOut(false, true) : signOut(keepProgress));
      if (!left) setSigningOut("unsent");
    });
  }

  const alert = error && (
    <p className="a-account-error" role="alert">
      {error}
    </p>
  );

  if (!sync.configured) {
    return (
      <div className="a-page a-account">
        <div className="a-page-head">
          <div>
            <h1 className="a-h1">Accounts aren't set up yet</h1>
            <p className="a-lede">Your practice is saved in this browser, and everything works without an account.</p>
          </div>
        </div>
        <div>
          <Link to="/app" className="a-btn a-btn-primary">
            Back to practice
          </Link>
        </div>
      </div>
    );
  }

  if (!sync.signedIn) {
    return (
      <div className="a-page a-account">
        <section className="a-signin" aria-labelledby={signInId}>
          <h1 id={signInId} className="a-signin-title">
            Sign in to keep your progress
          </h1>
          <ul className="a-signin-list">
            {["The same progress on your phone and your computer", "Nothing is lost if this browser is cleared", "What you have done here comes with you"].map(
              (line) => (
                <li key={line}>
                  <Check size={18} strokeWidth={2} aria-hidden="true" />
                  {line}
                </li>
              ),
            )}
          </ul>
          <button type="button" className="a-btn a-g-btn" disabled={busy} onClick={() => void attempt(signInWithGoogle)}>
            <GoogleMark />
            Continue with Google
          </button>

          {EMAIL_SIGN_IN &&
            (codeSent ? (
              <form className="a-account-form" onSubmit={verifyCode}>
                <p className="a-sub" role="status">
                  We sent a 6-digit code to {email.trim()}. It can take a minute to arrive.
                </p>
                <label className="a-account-label" htmlFor={codeId}>
                  6-digit code
                </label>
                <input
                  id={codeId}
                  className="rs-input a-account-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
                <div className="a-backup-actions">
                  <button type="submit" className="a-btn a-btn-primary" disabled={busy}>
                    Sign in
                  </button>
                  <button
                    type="button"
                    className="rs-link"
                    onClick={() => {
                      setCodeSent(false);
                      setCode("");
                      setError("");
                    }}
                  >
                    Use a different email
                  </button>
                </div>
              </form>
            ) : (
              <form className="a-account-form" onSubmit={(event) => void sendCode(event)}>
                <p className="a-account-or">or use your email</p>
                <label className="a-account-label" htmlFor={emailId}>
                  Email
                </label>
                <input
                  id={emailId}
                  className="rs-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <div className="a-backup-actions">
                  <button type="submit" className="a-btn a-btn-ghost" disabled={busy}>
                    Email me a code
                  </button>
                </div>
              </form>
            ))}

          {alert}
          <p className="a-account-note">
            Free. Practice works the same without an account. Accounts are for students aged 13 and over. By signing in you agree to the <Link to="/terms">Terms</Link> and{" "}
            <Link to="/privacy">Privacy</Link> pages.
          </p>
        </section>
        <AccountSettings onName={setChosen} />
        <Help />
      </div>
    );
  }

  const googleName = (sync.name ?? "").trim().replace(/\s+/g, " ");
  // The name the student chose comes before the one Google sent
  const name = chosen ?? googleName;
  const how = [
    sync.provider === "google" ? "Signed in with Google" : sync.provider === "email" ? "Signed in with email" : "",
    memberSince(sync.since),
  ].filter(Boolean);
  const asking = sync.question !== null || signingOut !== "no";

  if (welcoming && sync.question === null) {
    return (
      <div className="a-page a-account">
        <Welcome
          googleName={googleName}
          onClose={() => {
            // The questions may have saved a name
            setChosen(loadName());
            setWelcoming(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="a-page a-account">
      <header className="a-me">
        <h1 className="sr-only">Account</h1>
        <span className="a-me-pic" aria-hidden="true">
          {initials(name, sync.email ?? "")}
        </span>
        {name && <p className="a-me-name">{name}</p>}
        {sync.email && <p className={name ? "a-me-mail" : "a-me-name a-me-only"}>{sync.email}</p>}
        {how.length > 0 && (
          <p className="a-me-how">
            {how.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>
        )}
        {sync.question === null && (
          <p className="a-me-status" role="status" data-state={sync.status === "idle" && sync.lastSyncedAt === null ? "new" : sync.status}>
            {syncStatusLine(sync)}
          </p>
        )}
        {sync.question === null && (sync.status === "offline" || sync.status === "error") && (
          <button type="button" className="a-link" onClick={() => void syncNow()}>
            Try again
          </button>
        )}
      </header>

      {sync.question === "is-it-yours" ? (
        <Panel
          title="This browser already has practice on it. Is it yours?"
          body="Add it to your account, or remove it from this browser and use only what your account already has."
        >
          <div className="a-backup-actions">
            <button type="button" className="a-btn a-btn-primary" onClick={() => void attempt(() => answerQuestion("merge"))}>
              Add it to my account
            </button>
            <button type="button" className="a-btn a-btn-ghost" onClick={() => void attempt(() => answerQuestion("replace"))}>
              It's not mine
            </button>
          </div>
        </Panel>
      ) : sync.question === "replace" ? (
        <Panel title="This browser has progress from another account" body="Replace it with yours? The two are never mixed.">
          <div className="a-backup-actions">
            <button type="button" className="a-btn a-btn-primary" onClick={() => void attempt(() => answerQuestion("replace"))}>
              Replace it with mine
            </button>
            <button type="button" className="a-btn a-btn-ghost" onClick={() => void attempt(() => answerQuestion("cancel"))}>
              Cancel
            </button>
          </div>
        </Panel>
      ) : signingOut !== "no" ? (
        <Panel
          title={signingOut === "unsent" ? "Some practice isn't in your account yet" : "Sign out"}
          body={
            signingOut === "unsent"
              ? "If you remove it now, it's gone for good. Keep it here, or connect to the internet and try again."
              : sync.status === "idle"
                ? "Keep your progress on this browser, or remove it? Your account keeps its copy either way."
                : "Your latest practice isn't saved to your account yet. Only this browser has it. Keep your progress here, or remove it?"
          }
        >
          <div className="a-backup-actions">
            <button type="button" className="a-btn a-btn-primary" onClick={() => leave(true)}>
              Keep it here
            </button>
            <button type="button" className="a-btn a-btn-ghost" onClick={() => leave(false)}>
              {signingOut === "unsent" ? "Remove it anyway" : "Remove from this browser"}
            </button>
          </div>
          <div className="a-account-links">
            <button type="button" className="rs-link" onClick={() => setSigningOut("no")}>
              Stay signed in
            </button>
          </div>
        </Panel>
      ) : null}

      {alert}

      <AccountSettings googleName={googleName} onName={setChosen} />

      {!asking && (
        <>
          <ul className="a-set" aria-label="Account">
            <li>
              <button
                type="button"
                className="a-set-row a-set-out"
                disabled={busy}
                onClick={() => {
                  setSigningOut("asking");
                  // So the choice's "hasn't synced yet" warning describes this moment, not the last sync
                  void syncNow();
                }}
              >
                Sign out
              </button>
            </li>
            <li>
              <button type="button" className="a-set-row a-set-out" disabled={busy} onClick={() => setEverywhere(true)}>
                Sign out everywhere
              </button>
            </li>
          </ul>
          <Help />
          <p className="a-set-foot">
            <button type="button" className="rs-link rs-link-danger" onClick={() => setDeleting(true)}>
              Delete my account
            </button>
          </p>
        </>
      )}

      <ConfirmDialog
        isOpen={everywhere}
        title="Sign out on every device?"
        body="This signs you out on every phone and computer, this one too. A device that is open now can take up to an hour to notice. Your progress stays in your account, and practice already on a device stays on it."
        cancelLabel="Cancel"
        confirmLabel="Sign out everywhere"
        onCancel={() => setEverywhere(false)}
        onConfirm={() => {
          setEverywhere(false);
          void attempt(signOutEverywhere);
        }}
      />

      <ConfirmDialog
        isOpen={deleting}
        title="Delete your account?"
        body="This erases your account and the progress saved on the server. Progress in this browser stays. This can't be undone."
        cancelLabel="Cancel"
        confirmLabel="Delete account"
        confirmVariant="destructive"
        onCancel={() => setDeleting(false)}
        onConfirm={() => {
          setDeleting(false);
          void attempt(deleteAccount);
        }}
      />
    </div>
  );
}
