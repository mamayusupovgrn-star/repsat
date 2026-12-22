import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Link } from "react-router";
import { Calculator, Check, Clock, Highlighter, RotateCcw, Strikethrough, Table, Timer } from "lucide-react";
import { BrandMark } from "../components/app/BrandMark";
import { planReps } from "../components/landing/planReps";
import { COMPLEMENT_STATEMENT, SITE_NAME, TRADEMARK_DISCLAIMER } from "../config/site";
import { SYNC_CONFIGURED } from "../sync/config";
import { upcomingTestDates } from "../config/sat-dates";
import { CATALOG_TOPICS, POOL_QUESTION_COUNT, TOTAL_QUESTION_COUNT } from "../data/catalog";
import { usePageMeta } from "../components/app/usePageMeta";

const POOL_SIZE = POOL_QUESTION_COUNT;
const TOTAL_QUESTIONS = TOTAL_QUESTION_COUNT;
const RW_TOPICS = CATALOG_TOPICS.filter((t) => t.section === "rw");
const MATH_TOPICS = CATALOG_TOPICS.filter((t) => t.section === "math");
const fmt = (n: number) => n.toLocaleString("en-US");
// With optional sign-in, "no account" would read as "there are none"
const noAccount = () => (SYNC_CONFIGURED ? "No account needed" : "No account");
const fmtDay = (iso: string) =>
  new Date(`${iso}T08:00`).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });

/** Marker highlight that fills in as it scrolls into view */
function Mark({ children, tone }: { children: ReactNode; tone?: "lav" }) {
  return <span className={tone === "lav" ? "l-mk l-mk-lav" : "l-mk"}>{children}</span>;
}

function useNow(everyMs: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(id);
  }, [everyMs]);
  return now;
}

const START = (
  <Link to="/app" className="l-btn">
    Start practising free
  </Link>
);

const subscribeNever = () => () => {};

/** False while the browser takes over the homepage the build drew (on the build's day), true after */
function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}

function RepPlanner() {
  const hydrated = useHydrated();
  const now = useNow(30_000);
  const upcoming = upcomingTestDates(now);
  const [picked, setPicked] = useState(upcoming[0]?.date ?? "");
  const [perDay, setPerDay] = useState(15);
  const test = upcoming.find((d) => d.date === picked) ?? upcoming[0];
  if (!test || !hydrated) return null;
  const plan = planReps(test.date, perDay, now, POOL_SIZE);
  const weeks = Math.max(1, Math.min(26, Math.ceil(plan.days / 7)));

  return (
    <div className="l-planner">
      <div>
        <label className="l-field">
          <span>Your SAT date</span>
          <select value={test.date} onChange={(e) => setPicked(e.target.value)}>
            {upcoming.map((d) => (
              <option key={d.date} value={d.date}>
                {fmtDay(d.date)}
                {d.anticipated ? " (expected)" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="l-field">
          <span>
            Questions a day <b>{perDay}</b>
          </span>
          <input type="range" min={5} max={40} step={5} value={perDay} onChange={(e) => setPerDay(Number(e.target.value))} />
        </label>
        <p className="l-small l-strong">Time left to test day</p>
        <div className="l-count">
          <div><b>{plan.days}</b><span>days</span></div>
          <div><b>{plan.hours}</b><span>hours</span></div>
          <div><b>{plan.minutes}</b><span>minutes</span></div>
        </div>
        <p className="l-small">{test.registerBy ? `Register by ${fmtDay(test.registerBy)}.` : "Date not confirmed yet."}</p>
      </div>
      <div>
        <div className="l-out">
          <div><span className="l-small">Questions by test day</span><b data-testid="plan-total">{fmt(plan.total)}</b></div>
          <div><span className="l-small">Sets of 10</span><b>{fmt(plan.sets)}</b></div>
        </div>
        <div className="l-chart" aria-hidden="true">
          {Array.from({ length: weeks }, (_, i) => (
            <i key={i} style={{ height: `${Math.max(3, ((i + 1) / weeks) * 100)}%` }} />
          ))}
        </div>
        <div className="l-chart-foot" aria-hidden="true"><span>This week</span><span>Test week</span></div>
        <p className="l-verdict" aria-live="polite">
          {plan.coversPool
            ? `You'd finish all ${fmt(POOL_SIZE)} topic questions by ${plan.finishOn.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, with time left for mistakes and timed modules.`
            : `That covers ${plan.coverage}% of the ${fmt(POOL_SIZE)} topic questions. A few more a day gets you through them all.`}
        </p>
      </div>
    </div>
  );
}

function ExamClock() {
  const [left, setLeft] = useState(32 * 60);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 32 * 60)), 1000);
    return () => clearInterval(id);
  }, []);
  return <b>{`${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`}</b>;
}

const Steps = ({ on }: { on: number }) => (
  <span className="l-steps3" aria-hidden="true">
    {[1, 2, 3].map((n) => <i key={n} className={n <= on ? "on" : undefined} />)}
  </span>
);

const TOOLS = [
  { Icon: Timer, name: "Timer", note: "Hide it if it distracts you." },
  { Icon: Highlighter, name: "Highlights", note: "Mark up the passage." },
  { Icon: Strikethrough, name: "Cross-out", note: "Eliminate choices." },
  { Icon: Calculator, name: "Calculator", note: "One click away." },
  { Icon: Table, name: "Reference sheet", note: "The math formulas." },
];

const FREE = [
  `Practice by topic, all ${CATALOG_TOPICS.length} skills`,
  "Timed full-length modules",
  "Mistakes that come back",
  "Daily question and streak",
  "Progress by skill and difficulty",
];

export function HomePage() {
  usePageMeta(null);
  // Once the listed dates have all passed, the planner and its menu link step aside instead of showing nothing
  const [hasTestDates] = useState(() => upcomingTestDates(new Date()).length > 0);
  return (
    <div className="landing">
      <nav className="l-nav" aria-label="Homepage">
        <div className="l-wrap">
          <Link to="/" className="l-brand">
            <BrandMark size={30} />
            {SITE_NAME}
          </Link>
          <div className="l-links">
            <a href="#how">How it works</a>
            {hasTestDates && <a href="#plan">Plan</a>}
            <a href="#tools">Test-day tools</a>
            <a href="#free">Free</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="l-nav-end">
            {SYNC_CONFIGURED && <Link to="/account" className="l-nav-link">Sign in</Link>}
            <Link to="/app" className="l-btn l-btn-sm">Open the app</Link>
          </div>
        </div>
      </nav>

      <main>
        <header className="l-hero">
          <div className="l-wrap">
            <div className="l-doodle l-d1" aria-hidden="true">
              <b className="l-hand">{fmt(TOTAL_QUESTIONS)}</b>
              <span className="l-hand">original questions</span>
              <svg width="90" height="40" viewBox="0 0 90 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 30 C30 36 60 28 82 10" /><path d="M70 8 l12 2 -4 12" /></svg>
            </div>
            <div className="l-doodle l-d2" aria-hidden="true">
              <b className="l-hand">{CATALOG_TOPICS.length}</b>
              <span className="l-hand">SAT skills</span>
              <svg width="60" height="50" viewBox="0 0 60 50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M8 42h44M14 42V30M28 42V20M42 42V8" /></svg>
            </div>
            <div className="l-doodle l-d3" aria-hidden="true">
              <span className="l-hand">misses come back</span>
              <b className="l-hand">3 · 7 days</b>
            </div>
            <div className="l-doodle l-d4" aria-hidden="true">
              <span className="l-hand">no sign-up</span>
              <b className="l-hand">$0</b>
              <svg width="70" height="30" viewBox="0 0 70 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M5 18c10-10 20 10 30 0s20 10 30 0" /></svg>
            </div>

            <h1>
              <Mark tone="lav">SAT</Mark> practice that <Mark>sticks</Mark>.
            </h1>
            <p className="l-lede">
              Short sets on the skill you pick, with the same tools as test day. Every miss comes back until you get it right.
            </p>
            {START}
            <span className="l-sub-cta">{noAccount()}. Start in seconds.</span>
            <ul className="l-trust">
              {[noAccount(), "No ads", "Progress saved on your device"].map((t) => (
                <li key={t}><Check size={16} strokeWidth={3} aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </div>
        </header>

        <section className="l-band l-center" id="how">
          <div className="l-wrap">
            <span className="l-kick l-hand">three steps, every day</span>
            <h2>How a <Mark>set</Mark> works</h2>
            <div className="l-steps">
              <div className="l-step">
                <div className="l-mock" aria-hidden="true">
                  {[["Transitions", "rw", 80], ["Words in Context", "rw", 55], ["Linear functions", "math", 35], ["Circles", "math", 10]].map(([name, s, w]) => (
                    <div className="l-row" key={name}>
                      <span><span className={`l-dot l-dot-${s}`} />{name}</span>
                      <span className="l-bar"><i style={{ width: `${w}%` }} /></span>
                    </div>
                  ))}
                </div>
                <span className="l-n">01</span>
                <h3>Pick from {CATALOG_TOPICS.length} skills</h3>
                <p>Grouped the way the SAT groups them, {fmt(POOL_SIZE)} questions in all.</p>
              </div>
              <div className="l-step">
                <div className="l-mock" aria-hidden="true">
                  <div className="l-row"><span>Question 1</span><span className="l-pill l-good">Correct</span></div>
                  <div className="l-row"><span>Question 2</span><span className="l-pill l-good">Correct</span></div>
                  <div className="l-row"><span>Question 3</span><span className="l-pill l-bad">Not quite</span></div>
                  <div className="l-row"><strong>This set</strong><strong>8 of 10</strong></div>
                </div>
                <span className="l-n">02</span>
                <h3>Check as you go</h3>
                <p>See right away whether you got it, and why.</p>
              </div>
              <div className="l-step">
                <div className="l-mock" aria-hidden="true">
                  <div className="l-row"><span>Command of Evidence</span><Steps on={1} /></div>
                  <div className="l-row"><span>Percentages</span><Steps on={2} /></div>
                  <div className="l-row"><span>Boundaries</span><Steps on={3} /></div>
                  <div className="l-row"><strong>Due today</strong><strong>5</strong></div>
                </div>
                <span className="l-n">03</span>
                <h3>Misses come back</h3>
                <p>Review each one the same day, then 3 and 7 days later, until you get it right three times.</p>
              </div>
            </div>
            <p className="l-example">Example screens. Your lists start empty.</p>
          </div>
        </section>

        <div className="l-statement">
          <div className="l-wrap">
            <span className="l-kick l-hand">the whole idea</span>
            <p>You don't get better by reading answers. You get better by <Mark>doing it again</Mark>.</p>
          </div>
        </div>

        {hasTestDates && (
          <section className="l-band l-tight" id="plan">
            <div className="l-wrap">
              <div className="l-center">
                <span className="l-kick l-hand">try it</span>
                <h2>Plan your <Mark>reps</Mark></h2>
                <p className="l-intro">Pick your test date and how many questions a day you can do. See how far you'll get before test day.</p>
              </div>
              <RepPlanner />
            </div>
          </section>
        )}

        <section className="l-feat" id="mistakes">
          <div className="l-wrap">
            <div className="l-feat-head">
              <div>
                <span className="l-label"><i><RotateCcw size={16} aria-hidden="true" /></i>Mistakes</span>
                <h2>Never miss the <Mark>same one</Mark> twice</h2>
              </div>
              <div>
                <p>Every wrong answer joins your list. Review a section at a time, practise one early, or remove the ones you've got.</p>
                <Link to="/app" className="l-btn">Get started free</Link>
              </div>
            </div>
            <div className="l-stage l-cols" aria-hidden="true">
              <div>
                <div className="l-colh"><span>Reading and Writing</span><span className="l-btn l-btn-xs">Review R&amp;W (3)</span></div>
                <div className="l-row"><span>Inferences</span><Steps on={1} /></div>
                <div className="l-row"><span>Transitions</span><Steps on={2} /></div>
                <div className="l-row"><span>Cross-Text Connections</span><span className="l-pill">Due Friday</span></div>
              </div>
              <div>
                <div className="l-colh"><span>Math</span><span className="l-btn l-btn-xs">Review Math (2)</span></div>
                <div className="l-row"><span>Systems of equations</span><Steps on={1} /></div>
                <div className="l-row"><span>Right triangles</span><Steps on={2} /></div>
                <div className="l-row"><span>Percentages</span><span className="l-pill">Due tomorrow</span></div>
              </div>
            </div>
            <p className="l-example">Example list. Yours fills up as you practise.</p>
          </div>
        </section>

        <section className="l-feat l-exam" id="tools">
          <div className="l-wrap">
            <div className="l-feat-head">
              <div>
                <span className="l-label"><i><Clock size={16} aria-hidden="true" /></i>Test-day tools</span>
                <h2>Test day, <Mark>before</Mark> test day</h2>
              </div>
              <div>
                <p>The timer, the split screen and the built-in tools, so nothing on the screen is new when it counts.</p>
                <Link to="/practice" className="l-btn l-btn-lime">Try a timed module</Link>
              </div>
            </div>
            <div className="l-stage">
              <div className="l-exhead" aria-hidden="true"><span>Module 1 · Reading and Writing</span><ExamClock /><span>Hide</span></div>
              <ul className="l-tools">
                {TOOLS.map(({ Icon, name, note }) => (
                  <li key={name}><Icon size={22} aria-hidden="true" /><strong>{name}</strong><span>{note}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="l-band l-center">
          <div className="l-wrap">
            <span className="l-kick l-hand">keep the streak alive</span>
            <h2>Less like homework, more like a <Mark>workout</Mark></h2>
            <div className="l-games" aria-hidden="true">
              <div className="l-game">
                <span className="l-hand">streak</span>
                <h3>6 days</h3>
                <div className="l-week">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}><i className={i < 6 ? "on" : undefined} />{d}</span>)}
                </div>
              </div>
              <div className="l-game">
                <span className="l-hand">today's checklist</span>
                <h3>2 of 3 done</h3>
                {[["Daily question", true], ["One practice set", true], ["Review 5 mistakes", false]].map(([t, on]) => (
                  <div className="l-check" key={String(t)}><span className={on ? "l-box on" : "l-box"}>{on ? "✓" : ""}</span>{t}</div>
                ))}
              </div>
              <div className="l-game">
                <span className="l-hand">reps this week</span>
                <div className="l-big">140</div>
                <div className="l-tally">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i === 7 ? "l" : undefined} />)}</div>
              </div>
            </div>
            <p className="l-example">Example week. Your streak starts at day one.</p>
          </div>
        </section>

        <section className="l-band l-tight" id="free">
          <div className="l-wrap">
            <div className="l-center">
              <span className="l-kick l-hand">no catch</span>
              <h2>Everything's <Mark>free</Mark></h2>
              <p className="l-intro">No trial, no premium tier, no card. Every feature below is free.</p>
            </div>
            <ul className="l-free">
              {FREE.map((f) => <li key={f}>{f}<span className="l-badge">FREE</span></li>)}
              <li>{SYNC_CONFIGURED ? "Sign-up wall or card" : "Account, email or card"}<span className="l-badge l-badge-no">NOPE</span></li>
            </ul>
          </div>
        </section>

        <section className="l-band l-tight" id="faq">
          <div className="l-wrap">
            <h2 className="l-center">Questions</h2>
            <div className="l-faq">
              <details open><summary>Is this the official SAT?</summary><p>No. {SITE_NAME} is an independent practice tool. Use it alongside Bluebook, which has the official practice tests.</p></details>
              <details><summary>Are these real SAT questions?</summary><p>No. All {fmt(TOTAL_QUESTIONS)} questions are original, written to match the skills and difficulty mix of the digital SAT.</p></details>
              <details><summary>Do I need an account?</summary><p>No. Open it and start a set. Your progress is saved in your browser.{SYNC_CONFIGURED && " Sign in only if you want your progress on every device."}</p></details>
              <details><summary>Does it predict my score?</summary><p>No. It shows your accuracy by skill and difficulty, not an SAT score.</p></details>
            </div>
          </div>
        </section>

        <section className="l-final">
          <div className="l-wrap">
            <h2>Ready for <Mark>rep one</Mark>?</h2>
            <p>Pick a skill. Ten questions. See what comes back tomorrow.</p>
            <Link to="/app" className="l-btn l-btn-lime">Start practising free</Link>
          </div>
        </section>
      </main>

      <footer className="l-footer">
        <div className="l-wrap">
          <div className="l-fgrid">
            <div>
              <Link to="/" className="l-brand l-brand-dark">{SITE_NAME}</Link>
              <p>Free digital SAT practice. Original questions, real test tools.</p>
            </div>
            {[["Reading and Writing practice", RW_TOPICS], ["Math practice", MATH_TOPICS]].map(([title, topics]) => (
              <div key={String(title)}>
                <h2>{String(title)}</h2>
                <ul>
                  {(topics as typeof CATALOG_TOPICS).map((t) => (
                    <li key={t.slug}><Link to={`/practice/topic/${t.slug}`}>{t.skill}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h2>{SITE_NAME}</h2>
              <ul>
                <li><Link to="/practice">Timed modules</Link></li>
                <li><Link to="/about">About</Link></li>
                <li><Link to="/privacy">Privacy</Link></li>
                <li><Link to="/terms">Terms</Link></li>
              </ul>
            </div>
          </div>
          <div className="l-legal">
            <span>{TRADEMARK_DISCLAIMER}</span>
            <span>{COMPLEMENT_STATEMENT}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
