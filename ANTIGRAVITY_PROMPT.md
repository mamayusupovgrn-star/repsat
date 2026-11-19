## 1. Grounding Header
Read these three files in full before creating or modifying any file:
1. `/docs/RepSAT_Project_Bible.md`
2. `/docs/RepSAT_Technical_Spec.md`
3. `/ANTIGRAVITY_PROMPT.md`

These three documents override anything in this prompt if a conflict exists. Do not assume any file exists beyond those three documents; inspect the repository directory first.

## 2. Explicit Task Statement
Initialize the clean RepSAT V1 Vite + React 19 + TypeScript + Tailwind CSS project scaffold with exact locked dependencies, bundled KaTeX, self-hosted fonts, CSS design tokens, original `RepSAT` SVG logo masters, Netlify SPA `_redirects`, a Stage 1 visual verification shell at `/src/App.tsx`, and a passing Vitest smoke test.

## 3. File and Architecture Instructions

### Files to Create
Create these exact files at these exact paths:
* `/package.json` and `/package-lock.json`
* `/tsconfig.json`
* `/vite.config.ts`
* `/index.html`
* `/public/_redirects`
* `/public/favicon.svg`
* `/src/config/site.ts`
* `/src/assets/repsat-mark.svg`
* `/src/assets/repsat-mark-dark.svg`
* `/src/styles/tokens.css`
* `/src/styles/fonts.css`
* `/src/styles/global.css`
* `/src/main.tsx`
* `/src/App.tsx`
* `/tests/smoke.test.ts`

Leave Stage 2–9 directories uncreated until their dedicated prompts.

### Files That MUST NOT Be Touched
Do not modify, move, rename, or delete:
* `/docs/RepSAT_Project_Bible.md` — owner-governed product source of truth.
* `/docs/RepSAT_Technical_Spec.md` — owner-governed technical source of truth.
* `/ANTIGRAVITY_PROMPT.md` — owner-governed agent grounding file.

## 4. Exact Design Values

### Color Tokens (`/src/styles/tokens.css`)
Define every token inside `:root` with these exact variable names and exact hex values:
* `--color-brand-primary: #324DC7;`
* `--color-brand-primary-hover: #273FA8;`
* `--color-brand-navy: #1B2264;`
* `--color-brand-soft: #E6EDF8;`
* `--color-brand-accent: #FEDB00;`
* `--color-bg-page: #FAFAFA;`
* `--color-bg-surface: #FFFFFF;`
* `--color-text-primary: #202124;`
* `--color-text-secondary: #6F747C;`
* `--color-border-subtle: #C8CCD2;`
* `--color-border-control: #7C8794;`
* `--color-success-text: #176B3A;`
* `--color-success-bg: #EAF5EE;`
* `--color-error-text: #B42336;`
* `--color-error-bg: #FCECEE;`
* `--color-warning-text: #8A5A00;`
* `--color-warning-bg: #FFF4D6;`
* `--color-hl-yellow: #FFF1A8;`
* `--color-hl-blue: #D6E6FF;`
* `--color-hl-pink: #FFD6E7;`
* `--focus-ring: 2px solid #324DC7;`
* `--focus-offset: 2px;`

### Typography Tokens & Weights (`/src/styles/fonts.css` & `/src/styles/tokens.css`)
Bundle all three fonts locally using `@fontsource` packages (zero Google Fonts `<link>` tags in `/index.html`):
* `--font-ui: "Roboto", system-ui, -apple-system, sans-serif;` — import weights `400`, `500`, and `700` from `@fontsource/roboto`.
* `--font-reading: "Noto Serif", Georgia, serif;` — import weights `400` and `700` from `@fontsource/noto-serif`.
* `--font-math-support: "STIX Two Text", "Noto Serif", Georgia, serif;` — import weights `400`, `600`, `400 italic`, and `600 italic` from `@fontsource/stix-two-text`.
* Import `katex/dist/katex.min.css` inside `/src/styles/fonts.css` so Vite bundles KaTeX CSS and `.woff2` fonts locally. Do not override KaTeX internal `.katex` font families with `STIX Two Text`.

### Base Layout & Focus Rules (`/src/styles/global.css`)
* `html, body`: background `#FAFAFA`, text `#202124`, font-family `var(--font-ui)`, font-size `16px`, line-height `1.5`, `overflow-x: hidden`.
* Global keyboard focus rule on interactive elements (`a`, `button`, `input`, `select`, `textarea`, `[tabindex]`): `:focus-visible { outline: var(--focus-ring); outline-offset: var(--focus-offset); }`.
* Utility class `.tabular-timer`: `font-family: var(--font-ui); font-weight: 700; font-variant-numeric: tabular-nums;`.

### Original SVG Logo Masters (`/src/assets/repsat-mark.svg`, `/src/assets/repsat-mark-dark.svg`, `/public/favicon.svg`)
* `viewBox="0 0 40 40"`, square aspect ratio, crisp at `16px`, `24px`, `32px`, `40px`, and `64px`.
* Geometry: a `40px` by `40px` rounded square (`rx="9"`) containing a minimal geometric `R` whose right-facing counter/leg forms a forward play/replay triangle motif, paired with a small corner replay arc or triangle accent.
* `/src/assets/repsat-mark.svg` (light-background master) and `/public/favicon.svg`: container fill `#324DC7`, `R`/play glyph fill `#FFFFFF`, small accent fill `#FEDB00`.
* `/src/assets/repsat-mark-dark.svg` (dark-background asset master using identical `<path>` geometry): container fill `#1B2264`, `R`/play glyph fill `#FFFFFF`, small accent fill `#FEDB00`.

## 5. Exact Copy (Verbatim)
Use these exact strings wherever referenced:
* Document `<title>` in `/index.html`: `"RepSAT — One More Run."`
* Product Name: `"RepSAT"`
* Primary Slogan: `"One More Run."`
* Secondary Phrase: `"Run It Back."`
* Stage 1 Verification Banner Heading: `"RepSAT V1 — Foundation Verification"`
* Stage 1 Verification Subtext: `"Stage 1 scaffold active. Design tokens, bundled fonts, KaTeX, Lucide icons, and Math.js verified."`
* Mandatory Trademark Disclaimer: `"SAT® is a registered trademark of the College Board. Bluebook™ is a trademark of the College Board. RepSAT is an independent product and is not affiliated with, endorsed by, or sponsored by the College Board."`
* Mandatory Complement Statement: `"RepSAT is designed to complement official Bluebook practice, not replace it."`

## 6. Required Content & Sections in Order

1. **`/package.json` & `/vite.config.ts` & `/tsconfig.json`:**
   * Verify local Node version is `22.22.0` or higher; record `"engines": { "node": ">=22.22.0" }` in `/package.json`.
   * Install and pin exact versions (no `^` or `~` ranges on the locked dependencies):
     * `react` (`19.2.7` or higher, pinned exact) and `react-dom` (`19.2.7` or higher, pinned exact)
     * `react-router` pinned at `8.5.2`
     * `lucide-react` pinned at `1.75.0`
     * `mathjs` pinned at `15.2.0`
     * `katex` (latest stable, pinned exact)
     * `@fontsource/roboto`, `@fontsource/noto-serif`, `@fontsource/stix-two-text` (pinned exact)
     * Dev dependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `@types/katex`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`
   * Define npm scripts: `"dev": "vite"`, `"build": "tsc --noEmit && vite build"`, `"preview": "vite preview"`, `"typecheck": "tsc --noEmit"`, `"test": "vitest run"`.
   * Configure `/tsconfig.json` with `"strict": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, and `"jsx": "react-jsx"`.
   * Configure `/vite.config.ts` with `@vitejs/plugin-react`, `@tailwindcss/vite`, and Vitest `test: { environment: "jsdom" }`.

2. **`/public/_redirects`:**
   * Single line, exact content: `/*    /index.html    200`.

3. **`/src/config/site.ts`:**
   * Export typed constants: `SITE_NAME = "RepSAT"`, `PRIMARY_SLOGAN = "One More Run."`, `SECONDARY_PHRASE = "Run It Back."`, `FEEDBACK_FORM_URL = "#feedback-url-pending"`, `TRADEMARK_DISCLAIMER`, and `COMPLEMENT_STATEMENT` using the exact verbatim copy from Section 5.

4. **`/src/main.tsx`:**
   * Import `StrictMode` from `"react"`, `createRoot` from `"react-dom/client"`, `BrowserRouter` from `"react-router"`, `./styles/global.css`, and `App` from `./App`. Mount `<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>` to `#root`.

5. **`/src/App.tsx` (Temporary Stage 1 Verification Shell):**
   * Use semantic `<header>`, `<main>`, and `<footer>` landmarks inside a `#FAFAFA` page container (`max-width: 1024px`, centered, `24px` horizontal padding).
   * **Header (`#FFFFFF` background, `1px solid #C8CCD2` bottom border, `16px 24px` padding):** Render `/src/assets/repsat-mark.svg` at `36px` by `36px` alongside `"RepSAT"` (`Roboto 700`, `20px`, `#1B2264`) and a Lucide `CheckCircle2` icon (`20px`, `strokeWidth={2}`, `#176B3A`).
   * **Section 1 — Brand & Typography Check (`#FFFFFF` card, `1px solid #C8CCD2` border, `8px` radius, `24px` padding):** Render `<h1>` `"RepSAT V1 — Foundation Verification"` (`Roboto 700`, `28px`, `#1B2264`), `"One More Run."` (`Roboto 500`, `18px`, `#324DC7`), `"Run It Back."` (`Roboto 500`, `14px`, `#6F747C`), a `Noto Serif` `400` (`16px`, `#202124`) sample passage line, a `STIX Two Text` `400` (`16px`, `#202124`) formula label, and a `.tabular-timer` sample displaying `"32:00"` (`Roboto 700`, `20px`, `#1B2264`).
   * **Section 2 — Color Token Swatches (`#FFFFFF` card, `1px solid #C8CCD2` border, `8px` radius, `24px` padding):** Render a responsive grid displaying all 16 brand, neutral, and semantic color tokens with their hex labels.
   * **Section 3 — Bundled KaTeX & Math.js Check (`#FFFFFF` card, `1px solid #C8CCD2` border, `8px` radius, `24px` padding):** Render `\frac{3}{4} + \frac{1}{2} = \frac{5}{4}` via `katex.renderToString` (with `throwOnError: false`), and display the verified exact fraction result of `3/4 + 1/2` computed via `mathjs` (`fraction("3/4")` added to `fraction("1/2")`, formatted as `"5/4"`).
   * **Footer (`#FFFFFF` background, `1px solid #C8CCD2` top border, `20px 24px` padding):** Render the exact verbatim `TRADEMARK_DISCLAIMER` and `COMPLEMENT_STATEMENT` in `Roboto 400`, `13px`, `#6F747C`.

6. **`/tests/smoke.test.ts`:**
   * Verify `<BrowserRouter><App /></BrowserRouter>` renders `"RepSAT V1 — Foundation Verification"`, `"One More Run."`, the verbatim trademark disclaimer, `"5/4"` from `mathjs`, and non-empty `.katex` markup from bundled KaTeX with zero console errors.

## 7. Hard Constraints Checklist
* [ ] NEVER install or import `react-router-dom` — use `react-router@8.5.2` exclusively.
* [ ] NEVER load fonts or KaTeX CSS from external CDNs (`fonts.googleapis.com`, `cdn.jsdelivr.net`, `unpkg.com`). Every font and KaTeX asset must be bundled locally.
* [ ] NEVER use `#FEDB00` for body or small text on `#FFFFFF` or `#FAFAFA` backgrounds.
* [ ] NEVER include dark mode CSS rules or a theme toggle in V1.
* [ ] NEVER install unapproved dependencies (no Redux, Zustand, Framer Motion, Axios, or UI component libraries).
* [ ] NEVER use `eval()` or `new Function()`.
* [ ] NEVER copy or embed any College Board assets, Bluebook screenshots, or official SAT questions.
* [ ] ALWAYS render the exact verbatim College Board trademark disclaimer and Bluebook complement statement in the footer.
* [ ] ALWAYS commit exact pinned versions in `/package.json` and generate `/package-lock.json`.

## 8. Technical Requirements
* **Responsive Breakpoints to Verify:** `375px` (mobile), `768px` (tablet), `1024px` (compact desktop), `1280px` (laptop), and `1440px` (desktop) — zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at every breakpoint.
* **Accessibility Baseline (WCAG 2.2 AA):** Minimum `4.5:1` contrast ratio for normal text, minimum `3:1` contrast ratio for UI control borders (`#7C8794` on `#FFFFFF` and `#FAFAFA`), semantic landmarks (`<header>`, `<main>`, `<footer>`), descriptive `alt` text on logo `<img>` elements (`alt="RepSAT logo"`), and visible `2px solid #324DC7` `:focus-visible` outlines.
* **Build & Network Verification:** Run `npm run typecheck`, `npm test`, and `npm run build`. Confirm `/dist/_redirects` exists in the production build output and zero runtime network requests go to external domains when previewing `/dist`.

## 9. When You Are Done — Reporting Checklist
Report back by completing every checkbox below with concrete command outputs:
* [ ] Verified Node.js version is `22.22.0` or higher (paste exact `node -v` output).
* [ ] Confirmed exact installed versions in `/package.json`: `react`, `react-dom`, `react-router` (`8.5.2`), `lucide-react` (`1.75.0`), `mathjs` (`15.2.0`), `katex`, and `@fontsource/*`.
* [ ] Confirmed `react-router-dom` is absent from `/package.json` and `/package-lock.json`.
* [ ] Confirmed `npm run typecheck` passed with `0` TypeScript errors.
* [ ] Confirmed `npm test` passed with `0` failures and `0` console errors.
* [ ] Confirmed `npm run build` succeeded and `/dist/_redirects` contains `/*    /index.html    200`.
* [ ] Confirmed bundled KaTeX fonts and `@fontsource` `.woff2` files appear inside `/dist/assets/` with zero external CDN links in `/index.html` or `/dist/index.html`.
* [ ] Verified zero horizontal overflow and zero console errors at `375px`, `768px`, `1024px`, `1280px`, and `1440px`.
* [ ] Listed every file created, with exact relative paths.
* [ ] Explicitly flagged every detail you had to guess or decide on your own (or stated `"None"` if zero guesses were made).

## 10. Conflict-Resolution Rule
If anything in this prompt disagrees with `/docs/RepSAT_Project_Bible.md`, `/docs/RepSAT_Technical_Spec.md`, or `/ANTIGRAVITY_PROMPT.md`, the grounding documents win — stop immediately and report the exact conflict to the project owner rather than picking a side silently.