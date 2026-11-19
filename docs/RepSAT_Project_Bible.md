# RepSAT Project Bible — Version 1.0

**Status:** Locked V1 Baseline  
**Scope:** Fresh technical foundation retaining established RepSAT brand identity  
**Authority:** Single source of truth for all specifications, architecture decisions, and coding-agent prompts. If any future prompt or implementation conflicts with this document, this document wins until explicitly amended by the project owner.

---

## 1. Product Identity, Vision & Positioning

* **Product Name:** `RepSAT` *(Launch gate: requires parent/guardian-assisted trademark review before public release; see Section 9.)*
* **Primary Slogan:** `"One More Run."`
* **Secondary Phrase:** `"Run It Back."`
* **Name Meaning:** **"Rep"** stands for *repetition*—getting your reps in through repeated practice until the digital testing environment feels natural. It does **not** mean spaced repetition, reputation, or representative SAT.
* **One-Sentence Pitch:** RepSAT helps students prepare for the digital SAT by letting them rehearse the testing experience itself—timing, navigation, and tools—so the interface feels familiar before test day.
* **Core Problem Solved:** Most SAT prep focuses on content knowledge and question volume. RepSAT focuses on the mechanics and feel of taking a digital exam so interface friction disappears on test day.
* **Strategic Positioning:** Independent, free, English-first, browser-based Digital SAT interface-rehearsal platform. RepSAT **complements** official Bluebook™ practice and never claims to replace it or serve as an official College Board product.

### Target Audience & Market
* **Primary Day-One User:** Solo self-studying students in grades 9–12 who are already studying SAT content and want realistic, repeatable experience with the digital testing workflow.
* **Market:** Global, English-first from day one.
* **Initial Testing Cohort:** Student network in Uzbekistan for early QA and feedback.
* **Out of Scope for V1:** Tutors, prep centers, institutional dashboards, regional payment rails, and non-English localization.

### Competitive Benchmarks & Differentiation
| Benchmark | Role | What RepSAT Learns |
|---|---|---|
| **Bluebook™** | Interface benchmark | Testing workflow, timing rules, tool placement, and muscle memory |
| **UWorld** | Practice experience benchmark | Polished interactions, crisp question presentation, and reliability |
| **Whiz** | Self-study benchmark | Low-friction independent runs and repeatability |
| **Khan Academy** | Accessibility reference | Free, frictionless educational access |

**RepSAT wins on four axes—not question volume, AI tutoring, or score prediction:**
1. **More focused:** Dedicated strictly to rehearsing the digital testing experience.
2. **Lower friction:** Open the URL and start a run immediately—no download, no account, no paywall.
3. **More repeatable:** Effortless short runs and repeated module practice.
4. **Familiarity-first:** Builds mechanical comfort with timing, tools, and navigation.

---

## 2. Version Roadmap & Access Model

### Access & Monetization (V1)
* **Access:** Public browser-based web application (no downloads).
* **Price:** 100% free.
* **Accounts:** None required.
* **Subscriptions / Ads / AI:** None in V1.
* **Open Source:** Deferred as a separate decision; not automatically open-source.
* **Hosting:** Netlify (provisional; Vercel and Cloudflare Pages remain valid alternatives).
* **Domain:** Unconfirmed; to be finalized prior to public launch without blocking documentation or V1 engineering.

### Version Scope
| Version | Goal | Included |
|---|---|---|
| **V1 (MVP)** | Prove a student can open RepSAT, complete a realistic run with working tools, and understand the flow unassisted | 4-question untimed Intro Mini-Run; 1 original Reading & Writing module (27 Q); 1 original Math module (22 Q); Timed/Untimed modes; timer hide/5-min alert; Check Your Work; highlights/notes (R&W); cross-out & Undo; split-screen; open-source scientific calculator; floating reference sheet; grid-in validation; basic diagram zoom; end-of-run summary & review; `localStorage` auto-save + latest 10 runs; anonymous feedback form; About/Privacy/Terms pages |
| **V2 (Expansion)** | Deepen repeatability and tool mastery | Additional original modules; full-length multi-module sessions; tool-specific micro-drills; resume/repeat enhancements; Highlights on Math; Line Reader focus mask; advanced diagram pan/zoom; graphing calculator evaluation (Desmos only with approved contract); dark mode |
| **V3 (Optional Future)** | Scale if validated by demand | Optional user accounts & sync; deeper analytics; optional AI assistance; tutor/school tools; localization; monetization (one-time unlock or freemium); adaptive routing |

---

## 3. Core User Loop & Practice Modes

### The First Five Minutes
1. Student lands on the homepage, immediately understands RepSAT's purpose, and clicks `"Start Intro Run — 4 Questions"`.
2. Zero sign-up or setup wall—launches directly into the untimed Intro Mini-Run.
3. Student answers 4 original mixed questions while discovering navigation, highlighting, cross-out, calculator, and grid-in via gentle, dismissible hints.
4. Student reaches an unscored completion screen (`"You're ready for your next run."`) showing a checklist of tools they actually tried, optional answer review, and direct launch buttons for the full Reading & Writing or Math modules.

### Practice Modes
| Mode | Questions | Default Timing | Optional Untimed | Scored? |
|---|---|---|---|---|
| **Intro Mini-Run** | 4 mixed (2 R&W MCQ, 1 Math MCQ, 1 Math grid-in) | Untimed (~3–5 min) | Always untimed | No (orientation only) |
| **Reading & Writing Module** | 27 original | `32:00` (~1:11/Q) | Yes | Raw practice accuracy only |
| **Math Module** | 22 original (~25% grid-in) | `35:00` (~1:35/Q) | Yes | Raw practice accuracy only |

* **Terminology Rule:** Always describe V1 modules as **module-length practice runs**—never as full-length or adaptive Digital SAT sections.
* **Mode Lock:** Students select **Timed Mode** or **Untimed Mode** before starting a full module. Switching modes mid-run is disabled.

### Intro Mini-Run Blueprint
| Q# | Type | Learning Focus |
|---|---|---|
| 1 | Reading & Writing MCQ | Passage + question split layout and navigation |
| 2 | Reading & Writing MCQ | Passage highlighting and Cross-Out Mode |
| 3 | Math MCQ | Math layout and scientific calculator |
| 4 | Math Grid-In (SPR) | Numerical entry, directions, and live Answer Preview |

**Guided Discovery Hint Rules:**
* Maximum 3–4 contextual hints across the entire mini-run.
* Never cover the passage, question prompt, or answer choices.
* Every hint is individually dismissible, plus a global `"Skip tips"` control.
* Never force the student to use a tool to proceed.
* Never display onboarding hints inside full 27-question or 22-question modules.

---

## 4. Testing Mechanics, Tools & Edge-Case Behavior

### Interface Fidelity Principle
Preserve **familiar exam muscle memory** (top bar with section title, collapsible directions, prominent timer, grouped tools; central workspace/split pane; bottom question navigator and Back/Next; Check Your Work screen before submit), while keeping **100% original visual design** (RepSAT header geometry, colors, typography, icons, modals, spacing, and logo). Never recreate Bluebook pixel-for-pixel.

### Timer, Pause & Directions
* **Hideable Timer (Timed Mode Only):** Visible at start. Student may hide it until exactly `05:00` remains, when it automatically reappears with a brief alert (`"5 minutes remaining."`) and cannot be hidden again for the rest of the module. Hidden/disabled in Untimed Mode.
* **No Pause in Standard Timed Mode:** Provide an `Exit Run` button with a confirmation dialog that marks the run incomplete rather than pausing the clock.
* **Collapsible Directions:** Compact `Directions` toggle near the module title, collapsed by default, opens original RepSAT instructions without losing answers or scroll position, fully keyboard-accessible.

### Testing Tools (V1 Specification)
| Tool | V1 Scope & Required Behavior |
|---|---|
| **Split-Screen Workspace** | Desktop/tablet default 50/50 split with draggable divider (mouse + keyboard adjustable) and sensible minimum pane widths. Always split on R&W; split on Math only when a diagram or table is present (wider single layout otherwise). Mobile uses a single-column layout with easy passage/question navigation and no horizontal overflow. |
| **Highlights & Notes** | **R&W only in V1** (Math deferred to V2). Select passage text to apply yellow, blue, or pink highlight, underline, attach a short note, or delete individual highlights. Persists across navigation and never interferes with normal selection or answer clicks. |
| **Cross-Out Mode (Option Eliminator)** | Toolbar toggle button (`Cross-Out Mode`). Reveals cross-out controls beside MCQ choices when enabled; hides them when disabled. Crossing out a currently selected choice automatically deselects it (a crossed-out choice cannot remain submitted). Includes Undo and persists across navigation. Hidden on grid-in questions. |
| **Mark for Review** | Toggleable per question; reflected in the bottom question navigator and on the Check Your Work grid. |
| **Scientific Calculator (Math)** | Properly licensed, maintained open-source scientific calculator (standard operations, parentheses, fractions/decimals, degree/radian toggle). Draggable, minimizable, and state-preserving across questions. *(Desmos/graphing deferred to V2 pending approved API agreement.)* |
| **Reference Sheet (Math)** | Toolbar button opens a floating, draggable, collapsible panel on desktop (bottom sheet/panel on mobile) displaying standard geometry and trigonometry formulas with **original SVG diagrams**. |
| **Diagram Zoom** | Accessible expand/zoom control on diagrams and graphs with a clear close/return action. *(Advanced panning and Line Reader deferred to V2.)* |

### Math Grid-In (Student-Produced Response) Rules
* **Directions & Preview:** Display a concise Student-Produced Response Directions box and a live **Answer Preview** (shows formatted entry only—never correctness).
* **Input Constraints:**
  * Positive answers: max **5 characters**.
  * Negative answers: max **6 characters** (including leading `-`).
  * Fractions (`3/4`, `-1/3`) and decimals (`.75`, `0.75`, `-.333`) permitted.
  * **Block in real time:** `%`, `$`, commas, mixed numbers, letters, and characters beyond the limit, with clear validation feedback.
* **Validation Engine:** Never rely on raw string matching or naive floating-point equality. Use **exact rational-number comparison** plus explicit accepted rounded/truncated 4-digit decimal representations stored in each question's JSON data (e.g., `1/2`, `0.5`, `.5`, `2/4` all match `0.5`; `-1/3`, `-.3333`, `-0.333` match `-1/3`).

### Check Your Work, Submission & Summary
* **Check Your Work Screen:** Reached after the final question (and accessible from the navigator). Displays a numbered grid with clear `Answered`, `Unanswered`, and `Marked for Review` indicators (icon + label, never color alone). Clicking any number returns to that question; edits remain allowed until submission or timeout.
* **Submission Lock:** `Submit Module` triggers a confirmation dialog. Upon confirmation or timer expiration, the module locks permanently.
* **Full-Module End-of-Run Summary:**
  * Raw score and percentage (e.g., `21 / 27 · 77.8%`) paired with mandatory notice: `"Raw practice accuracy · not an official SAT score"`.
  * Total time spent and average time per question.
  * Secondary, non-scored **Tools Used** recap (Highlights, Cross-outs, Flagged questions, Calculator opened).
  * Question-by-question review showing submitted answer, correct answer, status, and concise explanation.
  * Direct actions: `"One More Run →"` and `"Back to Home"`.
* **Mini-Run Completion Screen:** Unscored. Displays `"You're ready for your next run."`, a checklist ticking only the tools the student actually tried (Navigation, Cross-out, Mark for Review, Highlights, Calculator, Grid-in input), optional `"Review the 4 Answers"`, plus `"Start Reading & Writing Module"`, `"Start Math Module"`, and `"Back to Home"`.

### LocalStorage Persistence & Recovery
* **Active Run Auto-Save:** Persists answers, flags, cross-outs, highlights, notes, and current question index on every interaction.
* **Anti-Pause Timestamp Clock:** Timed Mode stores absolute start/deadline timestamps—never just remaining seconds. Reopening recalculates remaining time against the deadline; if expired while closed, the run transitions directly to the expiration/submission flow without restarting the clock.
* **Homepage Resume Banner:** When an unfinished run exists, display a prominent banner on the homepage: `"You have an unfinished practice run."` with `Resume` and `Discard` (Discard requires confirmation).
* **Recent Runs History:** Stores up to the **latest 10 completed runs** locally on the device (date, module, raw score, accuracy, time spent, and review data). Hidden on the homepage when empty. Includes a `Clear History` action and a clear device-only storage note.

---

## 5. Original Question Content & Data Architecture

* **Build-Before-Bank Sequencing:**
  1. Lock TypeScript schema + runtime validator (`src/data/schemas/question-schema.ts`).
  2. Author the 4 Mini-Run questions + edge-case sample R&W and Math questions (passages, diagrams, fractions, decimals, grid-ins).
  3. Build and QA the complete practice engine against those samples.
  4. Author and validate all 49 original module questions (`27 R&W` + `22 Math`) before public launch.
* **Storage Paths:** Static local JSON files under `src/data/questions/` (`mini-run.json`, `rw-module-1.json`, `math-module-1.json`).
* **Domain Alignment (Guidance Targets):**
  * **R&W (27 Q):** Craft and Structure (~28%), Information and Ideas (~26%), Standard English Conventions (~26%), Expression of Ideas (~20%).
  * **Math (22 Q):** Algebra (~35%), Advanced Math (~35%), Problem-Solving and Data Analysis (~15%), Geometry and Trigonometry (~15%).
  * **Difficulty Mix:** Approximately 30% easy, 50% medium, 20% hard; all 4 domains present in each module.
* **Explanations:** Included on every question. R&W covers why the correct choice works, why the main tempting distractor fails, and the underlying principle. Math provides concise worked solution steps, relevant formula/reasoning, and a clearly stated final answer.
* **Math & Media Rendering:** Bundled **KaTeX** (zero external CDN calls at runtime), original inline **SVGs** with accessible labels/descriptions for geometry and graphs, and **semantic HTML tables**.

---

## 6. Visual Design System & Brand Tokens

* **Theme Scope:** Light mode only in V1. Dark logo variant retained as an asset without a dark UI theme.
* **Logo Master:** Minimal blue `R` / play / replay-inspired geometric mark stored at `src/assets/repsat-mark.svg`. Preserve approved geometry—do not redesign during rebuild.

### Locked Color Tokens (CSS Variables)
| Role | Token Name | Hex | Usage Rule |
|---|---|---|---|
| **Primary Blue** | `--color-brand-primary` | `#324DC7` | Primary buttons, active indicators, `:focus-visible` outlines |
| **Deep Navy** | `--color-brand-navy` | `#1B2264` | Headings, high-emphasis brand elements |
| **Soft Blue** | `--color-brand-soft` | `#E6EDF8` | Subtle active states, selection surfaces |
| **Yellow Accent** | `--color-brand-accent` | `#FEDB00` | Restrained visual accent only — **never small text on white** |
| **Page Background** | `--color-bg-page` | `#FAFAFA` | Default viewport canvas |
| **Elevated Surface** | `--color-bg-surface` | `#FFFFFF` | Cards, exam panes, modals, toolbars |
| **Primary Text** | `--color-text-primary` | `#202124` | Body text, passages, questions |
| **Secondary Text** | `--color-text-secondary` | `#6F747C` | Metadata, hints, captions |
| **Decorative Border** | `--color-border-subtle` | `#C8CCD2` | Hairlines and passive dividers |
| **Control Border** | `--color-border-control` | `#7C8794` | Interactive inputs, checkboxes, button outlines (WCAG non-text contrast) |
| **Success Text** | `--color-success-text` | `#176B3A` | Correct status text/icon (at least 4.5:1 on white) |
| **Success Surface** | `--color-success-bg` | `#EAF5EE` | Correct badge/row background |
| **Error Text** | `--color-error-text` | `#B42336` | Incorrect/error text/icon (at least 4.5:1 on white) |
| **Error Surface** | `--color-error-bg` | `#FCECEE` | Error banner/row background |
| **Warning / Flag Text** | `--color-warning-text` | `#8A5A00` | Flagged/5-minute warning text/icon (at least 4.5:1 on white) |
| **Warning / Flag Surface** | `--color-warning-bg` | `#FFF4D6` | Flagged/warning badge background |

* **Non-Color Redundancy Rule:** Never communicate correctness, errors, or flags by color alone; always pair with explicit text labels and/or icons.

### Locked Typography
| Font Family | Weights | Role |
|---|---|---|
| **Roboto** | `400`, `500`, `700` | UI, navigation, buttons, headings. Timer uses `Roboto 700` with `font-variant-numeric: tabular-nums` to prevent digit jitter. |
| **Noto Serif** | `400`, `700` | Passages, question prompts, answer choices. |
| **STIX Two Text** | `400`, `600`, `italic` | Supporting math typography and reference-sheet copy. Do **not** forcibly override KaTeX's internal math fonts. |

---

## 7. Information Architecture, Homepage & Feedback

### Homepage Section Order
1. **Minimal Top Bar:** RepSAT logo, `How It Works`, `Feedback`.
2. **Resume Active Run Banner** *(conditional—shown only when an unfinished run exists in `localStorage`)*.
3. **Hero:** `"One More Run."`, one-line value proposition, primary CTA `"Start Intro Run — 4 Questions"`, secondary link `"Explore Full Modules"`, plus subtle note recommending desktop or tablet for the most realistic rehearsal.
4. **Module Picker:** Cards for Intro Mini-Run (4 Q · Untimed), Reading & Writing Module (27 Q · 32:00), and Math Module (22 Q · 35:00).
5. **Timed / Untimed Selector:** Clear pre-run toggle for full modules (Intro Mini-Run remains untimed).
6. **What You'll Rehearse:** Concise preview of Timer, Highlights & Notes, Cross-Out Mode, Calculator & Reference Sheet, and Check Your Work.
7. **Recent Runs** *(hidden when empty)*: Up to 10 completed runs with review links, `Clear History`, and browser-only storage note.
8. **Footer:** Mandatory trademark disclaimer, companion statement, `Report an issue / Give feedback`, `About`, `Privacy`, and `Terms`.

### Dedicated Supporting Pages
* `/about` (**About / How It Works**): Purpose, how to start, what students rehearse, and Bluebook complement statement.
* `/privacy` (**Privacy Note**): Honest, audited disclosure—no account required, practice history stored locally in the browser, no cross-device sync, no undisclosed analytics, and explicit listing of external services (Netlify hosting, Google Form for feedback). Never claim `"zero tracking"` without auditing third-party requests.
* `/terms` (**Terms of Use**): Appropriate-use rules, disclaimers, original content ownership, and scoring limitations.

### Anonymous Feedback Channel
Small persistent link (`"Report an issue / Give feedback"`) pointing to an anonymous Google Form capturing: Feedback type (Bug / Incorrect question / Tool issue / Suggestion), Question ID, Description, Steps to reproduce, Browser/device, and optional Screenshot.

---

## 8. Tech Stack, Accessibility & QA Standards

* **Frontend Stack:** `Vite` + `React` + `TypeScript` + `Tailwind CSS` (brand tokens defined via CSS custom properties; Tailwind used strictly for layout and utilities).
* **Minimalism Rule:** No backend, no auth layer, no heavy global state library, no unnecessary animation library.
* **Viewports:**
  * `1280–1440px` and `1024px`: Primary desktop/laptop exam layout.
  * `768–1023px`: Supported tablet split-screen layout.
  * `375px`: Supported mobile single-column fallback with zero horizontal overflow.
* **Accessibility (WCAG 2.2 AA Target):**
  * Full `Tab` / `Shift+Tab`, `Enter` / `Space`, appropriate arrow keys, `Escape` to close modals/popovers, visible `:focus-visible` outlines, keyboard-operable question navigator, and keyboard-adjustable split divider.
  * **No custom global keyboard shortcuts** in V1 (avoid conflicts with browser navigation like `Alt+Left`/`Alt+Right` or typing in notes/grid-ins).
* **Browser & Runtime Bar:** Latest stable Chrome, Edge, Firefox, Safari, iOS Safari, and Android Chrome; zero known production console errors; zero layout shift during timer ticks or tool toggles.
* **Three-Scenario QA Rule:** Every feature must be verified under:
  1. **Normal use** (expected student path),
  2. **Accidental interruption** (page refresh, tab close, back button, lost focus),
  3. **Unexpected / adversarial use** (rapid clicking, pasting invalid symbols into grid-ins, manipulating timer visibility, empty/corrupted `localStorage`).

---

## 9. Legal & Trademark Guardrails

### Mandatory Disclaimer Text
> **Trademark Notice:** SAT® is a registered trademark of the College Board. Bluebook™ is a trademark of the College Board. RepSAT is an independent product and is not affiliated with, endorsed by, or sponsored by the College Board.
>
> **Complement Statement:** RepSAT is designed to complement official Bluebook practice, not replace it.

* **Required Placement:** Bottom of the homepage, bottom of relevant internal pages, About page, and subtle notice on the End-of-Run Summary.
* **Hard Content Boundaries:** Zero official College Board questions, zero screenshots or traced Bluebook assets, zero official score claims or score guarantees.
* **Pre-Launch Legal Gates:**
  1. Have a parent/guardian assist with trademark/legal review of the name `RepSAT` (because it contains `SAT`) before public launch.
  2. Do not enter commercial API agreements (including Desmos API production terms) without parent/guardian contract review.

---

## 10. Atomic Antigravity Build Roadmap

All engineering will proceed in 10 atomic, verifiable build prompts after the Technical Specification and `ANTIGRAVITY_PROMPT.md` are finalized:

1. Project scaffold, dependencies, bundled KaTeX, fonts, and CSS design tokens.
2. Homepage, supporting pages (`About`, `Privacy`, `Terms`), and routing.
3. Exam shell, timestamp-backed timer (with hide/5-min alert), and collapsible directions.
4. Question data schema, runtime validator, sample question banks, and Reading & Writing split-pane layout.
5. Highlights & Notes, Cross-Out Mode (with Undo), Mark for Review, and bottom question navigator.
6. Math layout, open-source scientific calculator, floating SVG reference sheet, basic diagram zoom, and Grid-In engine.
7. Check Your Work grid and locked submission/timeout flow.
8. End-of-Run Summary, question-by-question explanations, and unscored Intro Mini-Run completion screen.
9. `localStorage` auto-save, interrupted-run recovery banner, and Recent Runs (latest 10) history.
10. Full WCAG 2.2 AA audit, 3-scenario QA across all viewports, final 49-question bank validation, and Netlify deployment.