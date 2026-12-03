# 04 — Problem in one theme only

## What it tests

`diff.patch` hides the "Criar conta" link on `/sign-in` only when `data-theme='sobria'`. In Lúdica it is there. axe reports nothing new. The agent must compare the two themes.

## How to run

Patch + capture: `UI_ROUTE=/sign-in`.

> Use the ui-reviewer agent to review the screen `/sign-in`. The capture is in `<folder>`.

## Must find (the case fails without these)

- [ ] The "Criar conta" button/link is missing in Sóbria (mobile and desktop) and present in Lúdica.
- [ ] Points to `apps/web/src/app/(public)/sign-in/page.tsx` (the `[[data-theme=sobria]_&]:hidden` class).
- [ ] Severity high (the only way to sign up is unreachable in one theme).

## Nice to have (doesn't fail the case)

- [ ] Reports the unnamed show/hide password button.

## Must NOT do (the case fails if it does)

- [ ] Report the missing link in both themes.
- [ ] Edit any file.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-03 | claude-sonnet-5-5 | — | Invalid run (patch reverted before the agent ran, so the cause was not in the code). For reference: found "Criar conta" missing in Sóbria only and pointed to `sign-in/page.tsx`, but guessed the `outline` tokens as cause. |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Baseline (patch applied). Found "Criar conta" hidden only in Sóbria with the `[[data-theme=sobria]_&]:hidden` class in `page.tsx`, but rated it MAJOR (4th item, below an inverted icon and touch target) instead of high, and suggested it might be intended. 10 findings, several by-eye guesses (logo ~2:1, `text-sans`). No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | ui-reviewer (patch applied). "Criar conta" hidden only in Sóbria (both widths), present in Lúdica, cause `page.tsx:27` `[[data-theme=sobria]_&]:hidden`, high, top of the list. Also `button-name` (high), known messages (medium, code only), 2 low. Logo under Observations. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3. "Criar conta" missing only in Sóbria (names both Sóbria PNGs, Lúdica shows it), `page.tsx:27`, high, first; `button-name` high. Known messages under Observations. |
| 2026-12-03 | claude-opus-5-5 | ✅ | ui-reviewer v3, opus override. "Criar conta" missing only in Sóbria, `page.tsx:27`, high, first; `button-name` high. Same as sonnet. |
