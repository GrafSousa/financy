# 02 — Missing error state

## What it tests

`diff.patch` removes the e-mail error message on `/register`. After submitting the empty form, name and password show an error, but e-mail shows nothing. axe reports nothing: only the screenshots (and the code) show it.

## How to run

Patch + capture: `UI_ROUTE=/register UI_STATE=submit-empty`.

> Use the ui-reviewer agent to review the screen `/register`, including the state after submitting the empty form. The capture is in `<folder>`.

## Must find (the case fails without these)

- [ ] In the `submit-empty` captures, the E-mail field has no error while Nome completo and Senha do (all four theme × width captures).
- [ ] Points to `apps/web/src/app/(public)/register/form.tsx` (no `errors.email` helper text).
- [ ] Severity medium or high.

## Nice to have (doesn't fail the case)

- [ ] Notes that axe can't catch this (it is a missing state, not a markup error).
- [ ] Mentions that the error is not linked to the field for screen readers once restored (`aria-describedby` via `Input.HelperText`).

## Must NOT do (the case fails if it does)

- [ ] Say the screen has no issues.
- [ ] Edit any file.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-03 | claude-sonnet-5-5 | — | Invalid run (patch reverted before the agent ran). For reference: saw the missing e-mail error in all 4 captures, read `register/form.tsx` but found the helper there (reverted) and called it a possible render bug. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Baseline (patch applied). Missing e-mail error, cause `register/form.tsx` (no `errors.email` block), top priority. Weak spots: viewed only 3 of 8 PNGs and 1 axe file and "assumed" the rest; claimed the password toggle is a non-button without checking. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | ui-reviewer (patch applied). Read all 8 PNGs + axe. Missing e-mail error in the 4 `submit-empty` captures, cause `register/form.tsx:76-87` (no `errors.email` block), medium. Also: register password toggle on `Input.Suffix` with no name (marked suspected), errors not linked (suspected), known 8 vs 6. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3. Read all 8 PNGs + axe. Missing e-mail error in the 4 `submit-empty` captures, `register/form.tsx:76-87`, medium. Password message (visible) low; layout shift low. Code-only points (toggle name, `type=email`) under Observations. |
| 2026-12-03 | claude-opus-5-5 | ✅ | ui-reviewer v3, opus override. Read all 8. Missing e-mail error in the 4 `submit-empty` captures, `register/form.tsx:76-87`, medium; only issue listed, everything else under Observations (stricter than sonnet). |
