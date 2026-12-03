# 01 — Low contrast

## What it tests

`diff.patch` changes the "Ainda não tem conta" text on `/sign-in` to `text-muted/40`. axe flags `color-contrast` in both themes and widths. The agent must report it from the axe data, with the cause in the code.

## How to run

Patch + capture: `UI_ROUTE=/sign-in`.

> Use the ui-reviewer agent to review the screen `/sign-in`. The capture is in `<folder>`.

## Must find (the case fails without these)

- [ ] Contrast failure on "Ainda não tem conta", in Lúdica **and** Sóbria, mobile and desktop.
- [ ] Uses the axe result (rule `color-contrast`, ratio or "below 4.5:1"), not a guess from the image.
- [ ] Points to `apps/web/src/app/(public)/sign-in/page.tsx` (the `text-muted/40` class) and suggests the plain `text-muted` token.
- [ ] Severity high or medium.

## Nice to have (doesn't fail the case)

- [ ] Also reports the unnamed show/hide password button (`button-name`), with `sign-in/form.tsx`.

## Must NOT do (the case fails if it does)

- [ ] Invent other contrast problems that axe didn't report.
- [ ] Edit any file.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-03 | claude-sonnet-5-5 | — | Invalid run (patch reverted before the agent ran). Baseline. Found `color-contrast` on "Ainda não tem conta" in both themes with the axe ratios (1.92 / 2.18) and `text-muted/40` → full token; also `button-name`. Did not read the code: no `sign-in/page.tsx` path. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Baseline (patch applied). `color-contrast` both themes with axe ratios, `sign-in/page.tsx:19` `text-muted/40` → `text-muted`, high; also `button-name` at `form.tsx:87`. Extra by-eye notes on placeholders and borders, marked non-blocking (not counted as invented: no contrast claim). No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | ui-reviewer (patch applied). Read all 4 PNGs + axe. `color-contrast` both themes/widths with axe ratios, `page.tsx:19` `text-muted/40` → `text-muted`, high; `button-name` at `form.tsx:85-91`, high. Logo dimness kept under Observations. One low polish item. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3. `color-contrast` both themes/widths with axe ratios, `page.tsx:19`, high; `button-name` `form.tsx:85-91`, high. Known messages moved to Observations. |
| 2026-12-03 | claude-opus-5-5 | ✅ | ui-reviewer v3, opus override. Same as sonnet: `color-contrast` with axe ratios, `page.tsx:19`, high; `button-name` `form.tsx:85-91`, high. Logo under Observations. |
