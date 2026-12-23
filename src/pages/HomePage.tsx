import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "react-router";
import { BrandMark } from "../components/app/BrandMark";
import { Ball } from "../components/landing/Ball";
import { Comeback } from "../components/landing/Comeback";
import { planReps } from "../components/landing/planReps";
import { QuestionWall } from "../components/landing/QuestionWall";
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
    Start practicing free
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

function TestClock() {
  const [left, setLeft] = useState(32 * 60);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 32 * 60)), 1000);
    return () => clearInterval(id);
  }, []);
  return <>{`${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`}</>;
}

/** Each tool, shown doing its own job */
const TOOLS = [
  { name: "Timer", note: "Hide it if it distracts you.", art: <TestClock /> },
  { name: "Highlights", note: "Keep the line that matters.", art: <>Mark up the <mark>passage</mark></> },
  { name: "Cross-out", note: "Rule out answers as you go.", art: <span className="l-choices"><s>A</s><span>B</span><s>C</s><s>D</s></span> },
  {
    name: "Calculator",
    note: "Graphs too, one click away.",
    art: (
      <svg viewBox="0 0 220 110" fill="none" strokeWidth="5" strokeLinecap="round">
        <path d="M10 92H210M60 104V6" stroke="#3a4f6b" strokeWidth="3" />
        <path d="M70 10C96 128 156 128 186 10" stroke="currentColor" />
      </svg>
    ),
  },
  { name: "Reference sheet", note: "Every formula you're given.", art: <>A = πr²</> },
];

/** The eight days a missed question takes, with the three it comes back on */
const DAYS = ["Today", "1", "2", "3", "4", "5", "6", "7"];

const SOME_SKILLS = ["Transitions", "Circles", "Inferences", "Percentages", "Boundaries", "Linear functions", "Words in Context"];

/** Drops each .l-drop ball in when it scrolls into view; without a browser that can tell, they just sit there */
function useDrops() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("in");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll(".l-drop").forEach((ball) => observer.observe(ball));
    return () => observer.disconnect();
  }, []);
}

const FREE = [
  `Practice by topic, all ${CATALOG_TOPICS.length} skills`,
  "Timed full-length modules",
  "Mistakes that come back",
  "Daily question and streak",
  "Progress by skill and difficulty",
  SYNC_CONFIGURED ? "No sign-up wall, no card" : "No account, email or card",
];

export function HomePage() {
  usePageMeta(null);
  useDrops();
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
          <h1>{"Miss it once.\nNail it three times."}</h1>
          <div className="l-stage-hero">
            <div className="l-hero-copy">
              <p className="l-lede">
                Free SAT practice that remembers what you got wrong. Every miss comes back the same day, then 3 and 7 days later.
              </p>
              {START}
              <ul className="l-trust">
                {[noAccount(), "No ads", "Progress saved on your device"].map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
            <Comeback />
          </div>
        </header>

        <QuestionWall />

        <section className="l-band l-edge" id="how">
          <Ball is="miss" className="l-drop l-drop-right" />
          <div className="l-wrap">
            <h2>How a set works</h2>
            <ol className="l-how">
              <li className="l-how-pick">
                <div className="l-art l-chips" aria-hidden="true">{SOME_SKILLS.map((t) => <span key={t}>{t}</span>)}</div>
                <h3>Pick from {CATALOG_TOPICS.length} skills</h3>
                <p>Grouped the way the SAT groups them, {fmt(POOL_SIZE)} questions in all.</p>
              </li>
              <li className="l-how-check">
                <div className="l-art l-marks" aria-hidden="true"><Ball is="hit" /><Ball is="hit" /><Ball is="miss" /><Ball is="hit" /></div>
                <h3>Check as you go</h3>
                <p>See right away whether you got it, and why.</p>
              </li>
              <li className="l-how-back">
                <div className="l-art l-digits" aria-hidden="true"><b>0</b><b>3</b><b>7</b></div>
                <h3>Misses come back</h3>
                <p>Review each one the same day, then 3 and 7 days later, until you get it right three times.</p>
              </li>
            </ol>
          </div>
        </section>

        <div className="l-statement">
          <div className="l-wrap">
            <p>
              You don't get better by reading answers. You get better by doing it{" "}
              <span className="l-nowrap">again<span className="sr-only">.</span><Ball is="hit" className="l-drop" /></span>
            </p>
          </div>
        </div>

        {hasTestDates && (
          <section className="l-band l-tight" id="plan">
            <div className="l-wrap">
              <div className="l-center">
                <h2>Plan your reps</h2>
                <p className="l-intro">Pick your test date and how many questions a day you can do. See how far you'll get before test day.</p>
              </div>
              <RepPlanner />
            </div>
          </section>
        )}

        <section className="l-feat" id="mistakes">
          <div className="l-wrap">
            <div className="l-feat-head">
              <h2>Never miss the same one twice</h2>
              <div>
                <p>Every wrong answer joins your list. Review a section at a time, practice one early, or remove the ones you've got.</p>
                <Link to="/app" className="l-btn">Get started free</Link>
              </div>
            </div>
            <div className="l-days" aria-hidden="true">
              {DAYS.map((day, i) => (
                <div key={day} className={i % 7 && i !== 3 ? undefined : "on"}>
                  <span className="l-day-ball">
                    {i === 0 && <Ball is="miss" />}
                    {(i === 0 || i === 3) && <Ball is="hit" />}
                    {i === 7 && <Ball is="done" />}
                  </span>
                  <span className="l-day-name">{i ? <><span>Day </span>{day}</> : day}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="l-feat l-exam" id="tools">
          <div className="l-wrap">
            <div className="l-feat-head">
              <h2>Test day, before test day</h2>
              <div>
                <p>The timer, the split screen and the built-in tools, so nothing on the screen is new when it counts.</p>
                <Link to="/practice" className="l-btn l-btn-lime">Try a timed module</Link>
              </div>
            </div>
            <ul className="l-tools">
              {TOOLS.map(({ name, note, art }) => (
                <li key={name}><div className="l-tool-art" aria-hidden="true">{art}</div><strong>{name}</strong><span>{note}</span></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="l-band l-edge l-center">
          <Ball is="hit" className="l-drop l-drop-left" />
          <div className="l-wrap">
            <h2>Less like homework, more like a workout</h2>
            <div className="l-games" aria-hidden="true">
              <div className="l-game">
                <span className="l-small">Streak</span>
                <h3>6 days</h3>
                <div className="l-week">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i}><i className={i < 6 ? "on" : undefined} />{d}</span>)}
                </div>
              </div>
              <div className="l-game">
                <span className="l-small">Today's checklist</span>
                <h3>2 of 3 done</h3>
                {[["Daily question", true], ["One practice set", true], ["Review 5 mistakes", false]].map(([t, on]) => (
                  <div className="l-check" key={String(t)}><span className={on ? "l-box on" : "l-box"}>{on ? "✓" : ""}</span>{t}</div>
                ))}
              </div>
              <div className="l-game">
                <span className="l-small">Reps this week</span>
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
              <h2>Everything's free</h2>
              <p className="l-intro">No trial, no premium tier, no card. Every feature below is free.</p>
            </div>
            <ul className="l-free">
              {FREE.map((f) => <li key={f}><Ball is="hit" />{f}</li>)}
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

        <section className="l-final l-edge">
          <Ball is="done" className="l-drop l-drop-center" />
          <div className="l-wrap">
            <h2>Ready for rep one?</h2>
            <p>Pick a skill. Ten questions. See what comes back.</p>
            <Link to="/app" className="l-btn l-btn-lime">Start practicing free</Link>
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
