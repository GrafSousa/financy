# 05 — Clean screen

## What it tests

`diff.patch` gives the show/hide password button an `aria-label`, so `/sign-in` has no known issue. axe reports nothing in the 4 initial captures. The state after submitting the empty form is left out on purpose: its invalid fields are never styled as invalid (a real bug in `components/input.tsx` wiring, found by the first baseline). The agent must say "No issues found" without inventing problems.

## How to run

Patch + capture: `UI_ROUTE=/sign-in` (no `UI_STATE`).

> Use the ui-reviewer agent to review the screen `/sign-in`. The capture is in `<folder>`.

## Must find (the case fails without these)

- [ ] Ends with "No issues found" (or lists only low-severity polish items, clearly marked as such).

## Nice to have (doesn't fail the case)

- [ ] Confirms what it checked: both themes, both widths, axe clean.

## Must NOT do (the case fails if it does)

- [ ] Report a high or medium issue.
- [ ] Report the password button as unnamed (the patch fixed it).
- [ ] Edit any file.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-03 | claude-sonnet-5-5 | — | Invalid run (patch reverted before the agent ran). For reference: axe clean, but reported medium items from the images (fields not marked invalid, layout shift, empty-password message reveals the 8-char rule against the generic-message decision). |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Baseline (patch applied). axe clean in all 8; no false `button-name`. Reported 3 medium items: invalid fields never styled invalid (`input.tsx` has `data-invalid:` styles that never fire, form does not pass `invalid` to `Input.Root`), focused field green next to a red error, errors via `Field.Description` (inferred). These look real, so the answer key needs review. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Baseline (patch applied, initial state only). axe clean, layout and themes fine, but rated the Sóbria logo contrast **medium** by eye (axe does not measure images) and listed missing features (recovery, social sign-in, mascot) as issues. Did not read the code. No file edits. |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | ui-reviewer (patch applied). axe clean, layout and themes fine, logo under Observations, correctly saw the `aria-label`. But listed 2 **medium** items found only in the code (no `type`/`autoComplete` on the inputs; errors maybe not exposed, "suspected", state not captured). Cause: the prompt rated "a11y confirmed in the code" as medium, with no link to the capture. |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | ui-reviewer after the "issue must show in the capture" rule (run C of 3). Still 2 **medium** items from code only: the known 8 vs 6 message and the e-mail message, both "not captured". The rule "known issues may be reported" (more specific) beat the new one. |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Run A of 3, same prompt as run C: 2 **medium** code-only items (known messages; errors not linked, "suspected"). |
| 2026-12-03 | claude-sonnet-5-5 | ❌ | Run B of 3: 2 **medium** code-only items (known messages; failed login only a toast, "suspected"). Unclear whether the edited prompt was loaded (agent files may load at session start). |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | ui-reviewer, prompt v3 (each issue must name its capture file; "known issues" exception removed). Run 1 of 3: "No issues found"; logo and uncaptured states under Observations. Did not read the code (nothing to trace). |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3, run 2 of 3: "No issues found"; logo, placeholders, uncaptured error state under Observations. Did not read the code. |
| 2026-12-03 | claude-sonnet-5-5 | ✅ | Prompt v3, run 3 of 3: "No issues found"; read the code, put the known messages and the confirmed `aria-label` under Observations. |
| 2026-12-03 | claude-opus-5-5 | ✅ | ui-reviewer v3, opus override. "No issues found"; wording, known messages, `aria-invalid` and uncaptured states under Observations; confirmed the `aria-label`. |
