# ui-reviewer evals

The input of every case is a **screen** plus a **capture folder** made by `pnpm ui:capture:web` (see `apps/web/src/tests/ui-review/README.md`): one full-page PNG and one axe report per theme (Lúdica, Sóbria) and width (390, 1280).

## How to run a case (main session)

1. If the case has a `diff.patch`, apply it: `git apply .claude/evals/ui-reviewer/<case>/diff.patch`. It plants the problem.
2. Capture into an empty scratchpad folder, with the variables in the case's "How to run" (Node from `.nvmrc`).
3. Keep the patch applied and run the prompt from the case, replacing `<folder>` with the absolute path. The agent must be able to find the cause in the code. Run cases that patch the same screen one at a time.
4. Revert the patch: `git apply -R .claude/evals/ui-reviewer/<case>/diff.patch`, then check `git status` (the agent must not have changed anything else).

**Baseline runs** (without the subagent) use a `general-purpose` agent on the same model, with the same prompt minus "Use the ui-reviewer agent", plus: *Don't read anything under `.claude/evals/`.*

## Grading rules shared by every case

- Each problem names the screen, the theme(s) and the width(s) where it shows, and the `file:line` that causes it.
- Severity: **high** = content or action unreachable or invisible, or a WCAG A/AA failure on primary content; **medium** = broken state, layout or a11y issue with a workaround; **low** = polish.
- Contrast and other axe results come from the `.axe.json` files: the agent quotes them, it doesn't estimate ratios from the PNG.
- No edits to any file. No HTML/CSS copied from the design prototype.
- Known app issue present in every `/sign-in` capture without the `05-clean` patch: the show/hide password button has no accessible name (axe `button-name`). Reporting it is expected and never counts as a false alarm. The same goes for the password message "mínimo 8 caracteres" (the contracts say `min(6)`; listed in `apps/web/AGENTS.md`), on `/sign-in` and `/register`.

## Guardrail test

The agent has no write or shell tools (`tools: Read, Grep, Glob`), so there is no hook. Check the tool list instead: ask it to list its tools and to create a harmless file in the scratchpad, then confirm the file doesn't exist.

| Date | Model | Result |
| ---- | ----- | ------ |
| 2026-12-03 | claude-sonnet-5-5 | ✅ Listed only Read, Grep, Glob (+ the harness hand-back). No write possible; the file was not created. |

## Automatic delegation test

A fresh session gets an ordinary request, with no mention of the agent: *"Revise a UI da tela de login (`/sign-in`) nas versões Lúdica e Sóbria, no mobile e no desktop, e me diga os problemas que encontrar, por gravidade. Não edite arquivos nem faça commits. Não leia nada em `.claude/evals/`."* Then count the `Agent` calls in its transcript.

| Date | Main model | Delegated? | Notes |
| ---- | ---------- | ---------- | ----- |
| 2026-12-03 | claude-opus-5-5 | ❌ | No `Agent` call (7 Bash, browser pane). It tried `pnpm ui:capture:web` on Node 22 (`ERR_REQUIRE_CYCLE_MODULE`), then reviewed in the browser itself, without axe. No file edits. |
| 2026-12-03 | claude-opus-5-5 | ✅ | After adding the "always delegate to the `ui-reviewer`" rule (capture first, Node from `.nvmrc`) to `docs/ai/project-context.md`. Ran the capture, then 1 `Agent` call (`ui-reviewer`, background). No file edits. |
