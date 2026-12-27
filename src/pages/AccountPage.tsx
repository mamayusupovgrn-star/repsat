import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { usePageMeta } from "../components/app/usePageMeta";
import { ConfirmDialog } from "../components/exam/ConfirmDialog";
import { downloadBackup } from "../storage/backup";
import { EMAIL_SIGN_IN } from "../sync/config";
import {
  answerQuestion,
  deleteAccount,
  sendEmailCode,
  signInWithGoogle,
  signOut,
  start,
  syncNow,
  verifyEmailCode,
} from "../sync/runtime";
import { isNetworkFailure, syncStatusLine } from "../sync/status";
import { useSync } from "../sync/useSync";

/** A failure in words a student can act on; the raw message stays out of the page */
function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (/isn't set up/.test(message)) return message;
  if (isNetworkFailure(message)) return "Couldn't reach the server. Check your connection and try again.";
  if (/email address|invalid format/i.test(message)) return "That doesn't look like an email address.";
  if (/expired|invalid/i.test(message)) return "That code didn't work. Check it, or ask for a new one.";
  if (/rate limit|security purposes|too many/i.test(message)) return "Too many tries. Wait a minute, then try again.";
  return "Something went wrong. Please try again.";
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

const BackupFirst = () => (
  <button type="button" className="rs-link" onClick={downloadBackup}>
    Download a backup first
  </button>
);

export function AccountPage() {
  const sync = useSync();
  const location = useLocation();
  const emailId = useId();
  const codeId = useId();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  /** "unsent": removing would lose practice the account doesn't have */
  const [signingOut, setSigningOut] = useState<"no" | "asking" | "unsent">("no");
  const [deleting, setDeleting] = useState(false);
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
        <div className="a-page-head">
          <div>
            <h1 className="a-h1">Sign in</h1>
            <p className="a-lede">Keep your progress on every device. Practice works the same without an account.</p>
          </div>
        </div>
        <section className="a-card a-account-card" aria-label="Ways to sign in">
          <button type="button" className="a-btn a-btn-primary" disabled={busy} onClick={() => void attempt(signInWithGoogle)}>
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
            By signing in you agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy</Link> pages.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="a-page a-account">
      <div className="a-page-head">
        <div>
          <h1 className="a-h1">Account</h1>
          {sync.email && <p className="a-lede">{sync.email}</p>}
        </div>
      </div>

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
          <BackupFirst />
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
          <BackupFirst />
        </Panel>
      ) : signingOut !== "no" ? (
        <Panel
          title={signingOut === "unsent" ? "Some practice isn't in your account yet" : "Sign out"}
          body={
            signingOut === "unsent"
              ? "If you remove it now, it's gone for good. Keep it here, or connect to the internet and try again."
              : sync.status === "idle"
                ? "Keep your progress on this browser, or remove it? Your account keeps its copy either way."
                : "Your latest practice hasn't synced yet. Only this browser has it. Keep your progress here, or remove it?"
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
            <BackupFirst />
            <button type="button" className="rs-link" onClick={() => setSigningOut("no")}>
              Stay signed in
            </button>
          </div>
        </Panel>
      ) : (
        <section className="a-card a-account-card" aria-label="Sync">
          <p className="a-account-status" role="status">
            {syncStatusLine(sync)}
          </p>
          <div className="a-backup-actions">
            <button type="button" className="a-btn a-btn-primary" disabled={sync.status === "syncing"} onClick={() => void syncNow()}>
              Sync now
            </button>
            <button
              type="button"
              className="a-btn a-btn-ghost"
              disabled={busy}
              onClick={() => {
                setSigningOut("asking");
                // So the choice's "hasn't synced yet" warning describes this moment, not the last sync
                void syncNow();
              }}
            >
              Sign out
            </button>
          </div>
          <div className="a-account-links">
            <button type="button" className="rs-link rs-link-danger" onClick={() => setDeleting(true)}>
              Delete my account
            </button>
          </div>
        </section>
      )}

      {alert}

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
