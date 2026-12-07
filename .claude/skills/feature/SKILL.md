---
name: feature
description: Runs one Financy feature end to end with the harness subagents (design-reader → frontend → test-writer → ui-reviewer → backend-reviewer), stopping for the developer's approval. Only when the user types /feature.
argument-hint: <Notion story id/link, or a short description with Gherkin>
disable-model-invocation: true
---

# /feature

Run the feature below through the harness, one step at a time. Keep the task list up to date (one item per step).

Feature: $ARGUMENTS

## Fixed rules

- **No commit, push or PR** unless the developer asks for it in their own message.
- **Two approval points.** Stop and wait at step 3 (plan) and at step 8 (backend). Nothing after step 3 starts before the developer approves the plan.
- **Backend is written by the developer.** Never edit `apps/api` or `packages/contracts`; plan it and review it.
- Business rules from Notion stay out of the repository (public repo). Specs and tests describe only observable behavior; data is synthetic.
- Follow `docs/ai/project-context.md` and the layer `AGENTS.md` files. If the story or the design conflicts with them, ask.
- Record a timestamp (`date`) when the run starts and at each step, and note each subagent's token usage from its completion notice. They go in the final report.

## Steps

1. **Understand.** Read the story (Notion fetch, if an id or link was given) and the code it touches. List what exists and what is missing. If a business rule is unclear, ask.
2. **Design.** If the feature has a screen in the Claude Design canvas, prepare the design input and delegate to the `design-reader` (setup: `.claude/evals/design-reader/README.md`). If there is no screen, say so and skip.
3. **Plan → ✋ approval 1.** Present a short plan: frontend changes (files, components to reuse), backend plan for the developer (rules and tools, not code), the test scenarios in Gherkin, and what the ui-reviewer will check. Ask for approval and **stop**.
4. **Frontend.** Implement the approved frontend in `apps/web` (follow `apps/web/AGENTS.md`). Run `pnpm lint` and `pnpm check-types`.
5. **Tests.** Delegate the e2e specs to the `test-writer` with the route and the Gherkin. Run `pnpm test:e2e:web` (Node from `.nvmrc`). A failure the test-writer flagged as an app bug is fixed in the app, never by weakening the test.
6. **UI review.** Capture each changed screen with `pnpm ui:capture:web` into an empty scratchpad folder (add `UI_AUTH=1` / `UI_STATE` as needed), then delegate to the `ui-reviewer` with the route and the folder.
7. **Fix.** Fix the high and medium issues from the review, then capture and review again. At most 2 rounds; anything left goes to the final report.
8. **Backend → ✋ approval 2.** If the plan has backend work, tell the developer what to implement and **stop** until they say it is done. If not, say "no backend in this feature" and skip to step 10.
9. **Backend review.** Delegate to the `backend-reviewer` with the developer's diff. Relay its findings; the developer fixes them.
10. **Final report.** What changed (files), the ui-reviewer and backend-reviewer results (or why they were skipped), open items, and the metrics: total time and per step, fix rounds after review, tests changed after a failure, tokens per subagent. Offer commit messages, but don't commit.
