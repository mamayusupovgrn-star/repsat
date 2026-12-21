# Rebrand: RepSAT becomes Repset — short design

Date: 2026-12-14 · Status: approved by the user (picked option B "Steps", "Rename to Repset")

## Intent

The site looks AI-made: Tailwind's default blue, Geist, and a placeholder "R" logo. "SAT" is the College Board's trademark, so a name without it is safer and isn't tied to one exam. Keep the "reps" idea (practice by repetition), change the name and the look.

## Approaches

- **A · Tally:** four strokes and a slash, ink, paper and orange.
- **B · Steps (chosen):** three rising bars, the score climbing set by set; navy and electric lime.
- **C · Bubble:** a filled answer bubble, indigo and yellow.

## What changes

- **Name:** "Repset" everywhere a visitor reads it: the site name, page title, About, Privacy and Terms, the FAQ, the share card, the legal notice and the reset-save messages. "Rep" in About now explains "a set of reps".
- **Storage keys stay `repsat:v1:*`** so nobody loses saved progress.
- **Logo:** the three-bar mark (navy tile, two pale bars, one lime bar) in the sidebar and share card; a thicker version as the favicon. A dark-mode version uses a lime tile with navy bars.
- **Colors (app, Today, Practice, Mistakes, Progress, docs):**
  - Light: paper `#F4F6F1` ground, white cards, navy `#0E1B2C` ink and primary buttons, paper text on them.
  - Dark: deep navy ground, lime `#B8F23A` primary buttons with navy text.
  - Lime is a fill only (progress, the active nav item, streak, logo), never text on a light ground.
  - Links and focus rings use navy in light and lime in dark.
  - R&W stays purple and Math teal, tuned next to navy. Correct answers stay a deeper green so they never read as lime.
- **Fonts:** Archivo (variable, with width) for the wordmark and headings at a wider width, and for interface text at normal width. It replaces Geist in the app. Question text keeps Noto Serif and STIX.

## Not changing

- Layouts, pages and features.
- The full-test exam screens keep their test-like look (`tokens.css` / `system.css`), apart from the name.

## Calls I made

- Archivo for body text too, rather than a second sans, to keep it to one family.
- The slogans "One More Run." / "Run It Back." stay; only the title becomes "Repset — One More Run."
