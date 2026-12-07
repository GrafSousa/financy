# ADR 0001: `/feature` orchestrator for frontend features

- **Status:** accepted
- **Date:** 2026-12-03
- **Story:** TSK-88

## Context

The development harness has four subagents: `design-reader`, `test-writer`, `ui-reviewer` and `backend-reviewer`. Each one was evaluated on its own, and each needed a rule in `docs/ai/project-context.md` before a session would call it. Running them by hand means remembering the order, the setup of each one (design downloads, the UI capture) and the approval points.

The question was whether a single command that chains them is worth it, or whether it only adds cost.

## Decision

Keep a user-only skill, `/feature` (`.claude/skills/feature/SKILL.md`, `disable-model-invocation: true`), that runs: understand → `design-reader` → plan → **approval** → frontend → `test-writer` + e2e → UI capture + `ui-reviewer` (at most 2 fix rounds) → **approval** for backend → `backend-reviewer` → final report with metrics. It never commits and never edits backend code.

Use it for features with a screen in the Claude Design canvas. For small, code-only changes, call the agents directly or not at all.

## Evidence (first run)

Feature: fix `/categories` on mobile (390 px overflow, no mobile navigation, a non-token border). Frontend only.

| Metric | Value |
| --- | --- |
| Active time | about 12 min (understand + design + plan 6 min, frontend 2 min, tests 2 min, review 2 min), plus the wait for approval |
| Fix rounds after review | 0 |
| Tests changed after a failure | 0 (7/7 e2e on the first run) |
| Subagent tokens | about 172k: design-reader 100k (58%), test-writer 40k, ui-reviewer 33k |
| Backend review | skipped (no backend in the feature) |

## Consequences

- **Good:** the order and the setup are no longer remembered by hand; the plan approval is explicit; the run ends with test and review evidence and numbers. The UI capture found the root cause (`grid-cols-app` with `1fr`), and the review confirmed both themes and widths.
- **Cost:** most tokens go to reading the design. For a fix where the design is already known, skip step 2 or give the `design-reader` only the screen files.
- **Limits seen:** the capture has no seed data, so screens with lists are reviewed empty; the handoff export arrives as base64 and couldn't be saved without retyping, so the `design-reader` ran without it. The `backend-reviewer` path is still unmeasured.
- **When not to use it:** one-file fixes, copy changes, backend-only work (use the `backend-reviewer` directly), or when the developer wants to drive each step.

Revisit after the first full-stack story (with backend) is run through `/feature`.
