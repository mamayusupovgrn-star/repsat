import { useState } from "react";
import { Link } from "react-router";
import { DocLayout, DocSection } from "../components/layout/DocLayout";
import { useInBrowser } from "../components/app/useInBrowser";
import { usePageMeta } from "../components/app/usePageMeta";
import { PAGES } from "../config/pages";
import { countsAnswers, setCountsAnswers } from "../progress/question-counts";
import { MAX_SAVED_RUNS } from "../storage/storage-schema";
import { COUNT_URL } from "../config/counts";
import { DESMOS_KEY } from "../config/desmos";
import { EMAIL_SIGN_IN, SYNC_CONFIGURED } from "../sync/config";

/** Change it with the text below */
const LAST_CHANGED = "January 1, 2027";

/** What the site counts, and the switch that stops it */
function AnswerCount() {
  const [on, setOn] = useState(countsAnswers);
  // The page is drawn at build time, which can't know this browser's choice: the switch keeps its place and shows once it can
  const inBrowser = useInBrowser();
  return (
    <DocSection id="counts-heading" heading="Counting Right and Wrong Answers">
      <p>
        RepSAT counts how many students got each question right and how many got it wrong. This shows which questions are
        too easy, too hard or have a mistake in them.
      </p>
      <p>
        The first time you answer a question, your browser sends the question&apos;s number and whether your answer was
        right. A test&apos;s answers are sent together when you finish it. RepSAT adds one to the question&apos;s total
        and keeps only the totals: not who answered, which answer you chose, or when. If you are signed in, your account
        is not sent with it. Supabase, which runs the database, sees your IP address while it receives the count, as any
        web service does. So that one person can&apos;t send thousands of made-up answers, the database keeps a
        scrambled code made from that address, and how many answers came from it. It is not linked to the questions.
      </p>
      <label className="a-row a-count-switch" style={inBrowser ? undefined : { visibility: "hidden" }}>
        <input
          type="checkbox"
          className="a-check"
          checked={on}
          onChange={() => {
            setCountsAnswers(!on);
            setOn(countsAnswers());
          }}
        />
        <span className="a-row-text">
          Count my answers
          <small>This choice is for this browser. Answers already in the totals can&apos;t be taken out, because nothing shows whose they are.</small>
        </span>
      </label>
    </DocSection>
  );
}

export function PrivacyPage() {
  usePageMeta(...PAGES["/privacy"]);
  return (
    <DocLayout
      title="Privacy Note"
      lead={
        SYNC_CONFIGURED
          ? `RepSAT works without an account, and then your ${COUNT_URL ? "progress" : "practice"} stays in this browser. Accounts are optional.${COUNT_URL ? " Right and wrong answers are counted without names, and you can turn that off." : ""}`
          : "No account, no user database. Your practice stays in this browser."
      }
    >
      <DocSection id="no-account-heading" heading="No Account Required">
        {SYNC_CONFIGURED ? (
          <p>
            You can practice without registering or signing in, and you are then never asked for your name, email address,
            phone number or password. Accounts are optional: signing in adds one thing, keeping your progress on every
            device you use. Accounts are for students aged 13 and over. If you are younger, practice without one.
          </p>
        ) : (
          <p>
            RepSAT does not require registration or sign-in. You are never asked
            for your name, email address, phone number or password to practice.
          </p>
        )}
      </DocSection>

      <DocSection id="local-storage-heading" heading={SYNC_CONFIGURED ? "Without an Account" : "Browser-Local Storage"}>
        <p>
          Your in-progress practice test (answers, flags, cross-outs, highlights,
          notes and timer deadline) and up to your {MAX_SAVED_RUNS} most recent completed
          tests are stored in your browser&apos;s <code>localStorage</code> on
          this device only. So are your answers, marks and highlights in topic practice, your mistakes list and the ones
          you learned, your daily-question answers, the words you learned, the days you practiced, your test date, your
          goal score, the name you go by, what you said you want to get better at, and choices such as light or dark. The
          browser also keeps a copy of the site&apos;s own files, so that it opens without a connection.{" "}
          {SYNC_CONFIGURED
            ? COUNT_URL
              ? "While you are signed out, none of this is sent to a server. Only a count without your name is, described below."
              : "While you are signed out, nothing you do in RepSAT is sent to a user database."
            : "RepSAT has no user database and does not sync practice data across devices."}{" "}
          Clearing your browser site data, or
          using the in-app Clear History action, deletes saved tests from your
          device.
        </p>
      </DocSection>

      {SYNC_CONFIGURED && (
        <DocSection id="account-heading" heading="If You Sign In">
          <p>Signing in saves a copy of your progress on a server, so that it follows you. This is what is stored:</p>
          <ul>
            <li>
              <strong>Your email address,</strong> which is how the account knows you.
            </li>
            <li>
              <strong>Your progress:</strong> your finished practice sets and practice tests with the answers you gave, your
              mistakes list and the ones you learned, your answers, marks and highlights in topic practice, the days you practiced, your daily-question answers, the words you learned, your test date, your goal score, the name you go by and what you said you want to get better at. A test you are in the
              middle of, and your light or dark theme, stay on the device.
            </li>
            <li>
              <strong>Safety copies of your progress:</strong> how it looked at the end of earlier days, so that it can be
              put back if something spoils it.
            </li>
            <li>
              <strong>With Google sign-in,</strong> the name and profile-picture address that Google sends. Your name
              is shown to you only, on your Account page and in the greeting on Today. The picture isn&apos;t used.
            </li>
            <li>
              <strong>Sign-in records</strong> kept by the sign-in service: when you signed in, your IP address and your
              browser.
            </li>
          </ul>
          <p>
            In your browser, signing in also keeps a sign-in token, which keeps you signed in until you sign out, and
            your account&apos;s ID, a code made from your email address, a note of what has already synced, and the name
            Google sent, which is taken out when you sign out.
          </p>
          <p>
            If you answer &ldquo;How did you hear about RepSAT?&rdquo; after signing in, your answer is added to a total
            without your name. Your account only notes that you answered, so that you are counted once.
          </p>
          <p>
            RepSAT does not sell this data, show ads against it, or share your answers with anyone. Other students cannot
            read it: each account can reach only its own saved copy.
          </p>
          <p>
            To remove it, open the Account page and choose <em>Delete my account</em>. That erases your account, your
            saved progress and its safety copies from the server. Progress in your browser stays until you clear it. The sign-in service&apos;s
            own log of past sign-ins is separate and is not erased by this.
          </p>
        </DocSection>
      )}

      {COUNT_URL && <AnswerCount />}

      <DocSection id="analytics-heading" heading="Analytics">
        <p>
          RepSAT does not run undisclosed analytics scripts, behavioral
          profiling or third-party advertising trackers inside the application.
          All fonts and math-rendering assets are bundled with the application
          rather than fetched from external font or script CDNs.
        </p>
      </DocSection>

      <DocSection id="external-services-heading" heading="External Services">
        <ul>
          <li>
            <strong>Vercel Hosting:</strong> RepSAT is hosted on Vercel. When
            your browser loads pages or static assets, Vercel processes
            standard HTTP web requests (such as IP address and request
            metadata) as part of delivering the site.
          </li>
          {SYNC_CONFIGURED && (
            <li>
              <strong>Supabase:</strong> runs RepSAT&apos;s accounts and the database that holds signed-in students&apos;
              progress. It is contacted only when you open the Account page or are signed in
              {COUNT_URL ? ", and when an answer is counted" : ""}. If you choose Google
              sign-in, Google confirms who you are.
              {EMAIL_SIGN_IN ? " If you choose an emailed code, your address is passed to the service that delivers that email." : ""}
            </li>
          )}
          {DESMOS_KEY && (
            <li>
              <strong>Desmos:</strong> The graphing calculator for Math questions is made by Desmos and is loaded from
              desmos.com, only when you open the calculator. Desmos sees your IP address while it delivers the
              calculator, as any web service does. RepSAT sends Desmos nothing about you or your answers, and the
              calculator runs in a sealed frame, where it can&apos;t reach your sign-in or your progress. Your
              graph is kept only in the browser tab you drew it in, so that a reload doesn&apos;t clear it.
            </li>
          )}
          <li>
            <strong>Feedback form:</strong> Sending feedback is optional. What you write, the question ID if you
            gave one, and your email address if you chose to add it are stored in RepSAT&apos;s database, which Supabase
            runs. Supabase sees your IP address while it receives the message, as any web service does. To stop floods
            of messages, the database keeps a scrambled code made from that address for a short time. What you send
            is used only to fix problems and to reply to you.
          </li>
        </ul>
      </DocSection>

      <DocSection id="kept-heading" heading="How Long Things Are Kept">
        <ul>
          <li>
            <strong>In your browser:</strong> until you clear it. Of finished tests, the {MAX_SAVED_RUNS} most recent are kept.
          </li>
          {SYNC_CONFIGURED && (
            <li>
              <strong>Your account and its saved progress:</strong> until you delete the account. An account you stop
              using is not removed by itself.
            </li>
          )}
          {SYNC_CONFIGURED && (
            <li>
              <strong>Safety copies of that progress:</strong> one copy for each of the last 7 days it was saved on. Something
              you clear or change can stay in these copies until newer ones take their place. They are erased with the
              account.
            </li>
          )}
          <li>
            <strong>Feedback:</strong> until it is no longer needed to fix the problem or reply to you, or until you ask for
            it to be removed.
            {SYNC_CONFIGURED ? " Deleting your account doesn't remove feedback you sent, because feedback isn't linked to an account." : ""}
          </li>
          {COUNT_URL && (
            <li>
              <strong>Right and wrong totals:</strong> kept with no end date. They hold no names.
            </li>
          )}
          <li>
            <strong>Scrambled address codes,</strong> which limit how much one sender can send: only for the hour they are
            made in. They are erased when the first answer or message of a later hour arrives.
          </li>
        </ul>
      </DocSection>

      <DocSection id="asking-heading" heading="Asking About Your Data">
        <p>
          To see, correct or remove what RepSAT holds about you, write through the <Link to="/feedback">feedback form</Link> and
          leave your email address, so that you can get a reply.
          {SYNC_CONFIGURED
            ? " For an account, give the address you sign in with; you may be asked to show that the account is yours. If a child under 13 has made an account, a parent or guardian can ask for it to be removed in the same way."
            : ""}
        </p>
        <p>Last changed {LAST_CHANGED}.</p>
      </DocSection>
    </DocLayout>
  );
}
