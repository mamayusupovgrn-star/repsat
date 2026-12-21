# Repset Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename RepSAT to Repset and give the app the "Steps" brand: a three-bar mark, navy and lime colors, and Archivo type.

**Architecture:** The name comes from `SITE_NAME` where a component can read it; the remaining hard-coded copy is edited in place. The mark becomes one inline-SVG React component whose colors come from CSS variables, so it works in light and dark without a second file. Colors and fonts change only in the app token block of `src/styles/app.css` and in `src/styles/fonts.css`.

**Tech Stack:** React 19, Vite 8, Vitest 5 with Testing Library, plain CSS custom properties, `@fontsource-variable/archivo` 5.3.1.

**Spec:** `docs/superpowers/specs/2026-12-14-repset-rebrand-design.md`

## Global Constraints

- Visible name: `Repset`. Page title: `Repset — One More Run.`
- Storage keys keep the `repsat:v1:` prefix.
- Brand colors:
  - navy `#0E1B2C`
  - lime `#B8F23A`
  - paper `#F4F6F1`
  - pale bar `#E3E9DA`
- Lime is never a text color on a light ground.
- Exam screens (`tokens.css`, `system.css`) keep their look; only the name text changes there.
- Question text keeps Noto Serif and STIX Two Text.
- Commit only when the user asks.

## Review Focus

1. **Light-mode contrast:** body text, secondary text, links and button labels must each reach 4.5:1 or more.
2. **Dark-mode primary button:** navy text on lime must be readable, and the hover state must stay readable.
3. **Correct answers vs. lime:** a correct answer must be distinguishable from a brand highlight at a glance (`--a-high` stays a deeper green).
4. **Saved progress:** an existing browser save must still load after the rename. Task 1 adds a test pinning the storage keys.
5. **Share card:** the PNG must still render with the new colors, and the name must fit its 130 px baseline row.

---

### Task 1: Rename to Repset

**Files:**
- Modify: `src/config/site.ts`, `index.html`, `src/components/home/FaqSection.tsx`, `src/components/app/useRunStarter.tsx`, `src/pages/ExamRunPage.tsx`, `src/pages/AboutPage.tsx`, `src/pages/PrivacyPage.tsx`, `src/pages/TermsPage.tsx`, `src/components/summary/shareResultCard.ts` (text only), and the comment headers of `src/styles/app.css`, `system.css` and `tokens.css`
- Test: `tests/public-pages.test.tsx`, `tests/storage-service.test.ts`

**Interfaces:**
- Produces: `SITE_NAME = "Repset"`, which Task 2 uses for the wordmark and share card.

- [ ] **Step 1: Write the failing tests.**
  - In `tests/public-pages.test.tsx`, change the expected heading to `"About Repset & How It Works"`.
  - Add `it("never says RepSAT on the About page")`, which renders `/about` and asserts `expect(document.body.textContent).not.toMatch(/RepSAT/)`.
  - In `tests/storage-service.test.ts`, add `it("keeps the v1 storage keys so saves survive the rename")`. It asserts that `MISTAKES_STORAGE_KEY`, `RUN_HISTORY_STORAGE_KEY` and `ACTIVE_RUN_STORAGE_KEY` all start with `"repsat:v1:"`.
- [ ] **Step 2:** Run `npx vitest run tests/public-pages.test.tsx tests/storage-service.test.ts`. Expected: the 2 About tests fail and the storage test passes.
- [ ] **Step 3: Replace every visible "RepSAT" with "Repset".** In `AboutPage.tsx`, the "Rep" paragraph now says Repset means "a set of reps": practice the test's mechanics in short, repeatable sets.
- [ ] **Step 4:** Run `npx vitest run` and `grep -rnI "RepSAT" src index.html public`. Expected: all tests pass, and grep finds nothing except storage keys (`repsat:`) and asset filenames that Task 2 removes.

### Task 2: Mark, favicon and share card

**Files:**
- Create: `src/components/app/BrandMark.tsx`
- Modify: `src/components/app/AppShell.tsx`, `public/favicon.svg`, `src/components/summary/shareResultCard.ts`
- Delete: `src/assets/repsat-mark.svg`, `src/assets/repsat-mark-dark.svg`
- Test: `tests/smoke.test.tsx`

**Interfaces:**
- Consumes: `SITE_NAME` (Task 1).
- Produces: `BrandMark({ size }: { size: number }): JSX.Element`, an inline SVG with `aria-hidden="true"` and class `a-mark`. Its tile, pale bars and lead bar use the CSS variables `--brand-tile`, `--brand-bar` and `--brand-lead`, which Task 3 defines.

- [ ] **Step 1: Write the failing test** `it("shows the Repset mark and name in the sidebar")` in `tests/smoke.test.tsx`. It renders `/`, gets `screen.getByRole("link", { name: "Repset home" })`, and asserts the link contains `svg.a-mark` and the text `"Repset"`.
- [ ] **Step 2:** Run `npx vitest run tests/smoke.test.tsx`. Expected: FAIL, because there's no `svg.a-mark` yet.
- [ ] **Step 3: Implement `BrandMark` and use it in `AppShell`** in place of the `<img>`. Geometry, in a 48×48 viewBox:
  - tile: `rx` 11
  - bars at x = 10, 20.25 and 30.5, each 7.5 wide with `rx` 2
  - bar heights and tops: y = 27 (h 10), y = 20 (h 17), y = 11 (h 26)
  - the third bar is the lead bar
- [ ] **Step 4: Replace the favicon** with the 16-px-friendly version: bars at x = 9, 19.5 and 30, each 9 wide, on a navy tile. The pale bars are `#E3E9DA` and the lead bar is `#B8F23A`.
- [ ] **Step 5: Restyle the share card.**
  - `INK` becomes `#0E1B2C` and `SIGNAL` becomes `#B8F23A`.
  - Draw the three bars to the left of the name at the existing title row.
  - Text drawn on lime uses `INK`.
- [ ] **Step 6:** Run `npx vitest run`. Expected: all tests pass.

### Task 3: Colors and type

**Files:**
- Modify: `src/styles/app.css` (token blocks at lines 9–57 and the `[data-theme="dark"]` block, plus any `prefers-color-scheme` twin), `src/styles/fonts.css`, `package.json`

**Interfaces:**
- Produces: `--brand-tile`, `--brand-bar` and `--brand-lead` (consumed by `BrandMark`), and `--font-display-app` for the wordmark and headings.

- [ ] **Step 1:** Run `npm install @fontsource-variable/archivo@5.3.1`, then add `@import "@fontsource-variable/archivo/wdth.css";` to `fonts.css`.
- [ ] **Step 2: Light tokens.**
  - `--font-ui: "Archivo Variable", system-ui, sans-serif`
  - `--rs-ground: #F4F6F1`
  - `--rs-ink: #0E1B2C`
  - `--rs-ink-soft: #4A5566`
  - `--rs-accent: #0E1B2C`
  - `--rs-accent-soft: #E6EBDD`
  - `--rs-btn: #0E1B2C`, `--rs-btn-ink: #F4F6F1`, `--rs-btn-hover: #1C2D44`
  - `--rs-rw: #5B4FD6`, `--rs-math: #0E8A7C`
  - brand vars: tile `#0E1B2C`, bar `#E3E9DA`, lead `#B8F23A`
  - Wherever lime marks progress or the active nav item, it's a fill with navy text on top.
- [ ] **Step 3: Dark tokens.**
  - `--rs-ground: #08111D`
  - `--rs-card: #0F1C2E`
  - `--rs-ink: #EEF2E8`
  - `--rs-accent: #B8F23A`
  - `--rs-btn: #B8F23A`, `--rs-btn-ink: #0E1B2C`, `--rs-btn-hover: #CBF76A`
  - brand vars: tile `#B8F23A`, bar `#0E1B2C` at 55%, lead `#0E1B2C`
- [ ] **Step 4: Headings and wordmark** (`.a-h1`, `.a-wordmark span`) use Archivo at `font-stretch: 112%` and weight 800. Body text stays at 100% width.
- [ ] **Step 5:** Run `npx tsc --noEmit -p .` and `npx vitest run`. Expected: typecheck is clean and all tests pass.
- [ ] **Step 6: Check in the browser.**
  - Look at Today, Practice, a topic question, Mistakes, Progress and About, in light and dark mode.
  - Measure contrast with the page's computed colors for Review Focus 1–3. Expected: every text pair is 4.5:1 or more.
  - Take screenshots of both modes for the user.
