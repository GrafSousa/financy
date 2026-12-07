# Financy — Project context (memory for agents)

This file is Financy's **product and process** memory for Claude Code and other agents.
The **technical** guide (stack, commands, code conventions) lives in [AGENTS.md](../../AGENTS.md) and in each app's `AGENTS.md`.
It is imported by the root `CLAUDE.md`, so it is loaded in every session.

> **Keep it short and current.** When a decision changes, edit the line (don't add another one below it).
> Update the date below and mention the change in the commit (`docs(ai): ...`).

Last revision: 2026-12-03

## What Financy is

- Personal finance website: transactions, categories, accounts and a **Monthly goal**. Organization only: users don't register cards or perform financial operations.
- **No paid plan.**
- **Portfolio and learning** project: backend, cloud (AWS), messaging, IaC, CI/CD, security, system design and AI patterns (agents, guardrails, MCP, harness).
- Constraint: **zero cost**. AWS emulated locally; free hosting.

## Where each thing lives (source of truth)

| What | Where | Notes |
| --- | --- | --- |
| Stories, subtasks and status | **Notion** (Financy project page) | Single board. Don't use GitHub Projects. |
| Business rules | **Notion** | **Private.** The repository is public: don't copy detailed rules here. |
| Layout and UI | **Claude Design**: [Financy canvas](https://claude.ai/artifact/RVYa65mChFSY5WYuM2w1Ba) + [handoff](https://claude.ai/artifact/WGzkbBbmcyQfPNPqFQhTJu) | Private claude.ai artifacts. Figma is no longer used. |
| Backend/cloud strategy and AI track | Financy project documents on claude.ai | Summary in the sections below. |
| Code, specs, ADRs | This repository | Specs in `docs/specs/`, ADRs in `docs/adr/` (numbered, e.g. `0001-feature-orchestrator.md`). |

## Rules for agents in this repository

1. **Public repository.** Never commit secrets, `.env`, real user data or detailed business rules. Fixtures, seeds, screenshots and examples use **synthetic data**.
2. Specs describe only **observable behavior** (what the person sees and does). Whatever must stay private lives in Notion.
3. Before creating a service, component or helper, **look for an existing one and reuse it**.
4. Never disable, skip or delete tests to make CI pass. The number of tests must not drop.
5. New package: confirm it exists in the registry, check age and downloads, and install with an **exact version**.
6. When in doubt about a business rule, **ask**. Don't invent rules.
7. Code, tests and docs in English; UI text in pt-BR.

## Working agreement

- Work is organized **by feature** (e.g. the sign-up flow), each one covering frontend and backend.
- **Every implementation starts with a plan** approved by the developer.
- **Frontend:** the agent builds the layout and UI. Architectural decisions (state, data fetching, folder structure, new libraries) are discussed with the developer first.
- **E2E tests (web):** whenever Playwright tests for an `apps/web` screen must be written or changed, **always delegate to the `test-writer` subagent** (no need to ask) with the route and the Gherkin scenarios. Then the main session runs `pnpm test:e2e:web` and reports the failures the agent flagged as app bugs.
- **UI review (web):** whenever a web screen must be reviewed (asked for, or before a commit/PR that changes its UI), **always delegate to the `ui-reviewer` subagent** (no need to ask). First capture the screen with `pnpm ui:capture:web` into an empty scratchpad folder (Node from `.nvmrc`; see `apps/web/src/tests/ui-review/README.md`), then call the agent with the route and that folder.
- **Backend:** the developer writes all the code. The agent writes the plan and acts as **senior reviewer**: it reviews the code before any commit or PR and suggests improvements.

## Product and UI decisions

- **Mobile-first, responsive web** (not a native app). Every feature exists on mobile, without native-app patterns (e.g. no pull-to-refresh).
- **Two visual versions**, both also on mobile:
  - **Playful** ("Lúdica") → light theme, with mascot and more animation.
  - **Sober** ("Sóbria", formerly "premium") → dark theme.
- **Mascot:** a piggy bank.
- **Visual references:** NestJS Observe for the dashboard (animated background on sign-in and a subtle cursor light, animated entrance of cards and lists, red → dark gradients, neon tone); Cashly for the charts.
- **Initial charts:** income × expenses per month, spending by category, balance over time.
- **Highlight card:** "Monthly goal" ("Meta do mês").
- **Access flow:** a successful sign-in goes straight to the dashboard. Splash screen only on first access, after the e-mail is confirmed. The app is only usable with a confirmed e-mail. Social sign-in with Google and GitHub (small square buttons with an icon).
- **Errors:** an HTTP request that fails (offline or backend down) shows an **error toast**. Access screens use generic messages, for security. Details of the Access rules (MFA, lockout, recovery) are in Notion.
- **Redesign priority:** error states and accessibility → charts → mascot and animations.

## Working with Claude Design

- The layout is made in Claude Design, in two claude.ai artifacts (private; read them with the Artifact tool, `read` action):
  - **[Financy canvas](https://claude.ai/artifact/RVYa65mChFSY5WYuM2w1Ba)**: the screens. The index `project/canvas.json` lists each artboard with title and page (Acesso, Dashboard, Transações, Categorias, Perfil, Estados globais, Mascote, Style Guide; "Arquivo" = old versions, don't implement). Each screen is a `project/<Name>.dc.html`, in the Sober and Playful versions, desktop (1280px) and mobile (390px, `Mobile` suffix).
  - **[Design handoff](https://claude.ai/artifact/WGzkbBbmcyQfPNPqFQhTJu)** (Claude Docs doc): CSS tokens for both versions, typography, layout, components, screens and states, flows, mascot, motion, errors and validation, checklist and open items. Read it before implementing any screen.
- **Before implementing or restyling a screen, always delegate the reading to the `design-reader` subagent** (no need to ask): download `project/canvas.json`, the screen's `.dc.html` files and the handoff (exported as Markdown, `handoff.md`) into an empty scratchpad folder, then call the agent with the screen name and that folder. Setup details: [.claude/evals/design-reader/README.md](../../.claude/evals/design-reader/README.md#setup-before-each-run-main-session).
- The artifacts are read as code (HTML and text), not as images. To check the visuals, open the app in the browser and compare.
- Never copy the content of these artifacts into the repository; reference them by link.
- When implementing a handoff: reuse the components in `apps/web` and the Tailwind tokens; don't copy the prototype's HTML. Follow [apps/web/AGENTS.md](../../apps/web/AGENTS.md).
- If the handoff diverges from a decision on this page, **ask** before proceeding.

## Stories and specs

- Every story covers a **complete flow** (frontend + backend), with a description and acceptance criteria in **Gherkin** (Given/When/Then), checkboxes and subtasks.
- Separate Frontend and Backend subtasks, inside the story. Frontend includes components, tests and Storybook; backend describes rules and tools to integrate (not endpoint names).
- Every story has a "References" section pointing to the strategy and concepts of the cycle it covers.
- Target flow: story in Notion → short spec in `docs/specs/<id>.md` → PR (with links to story and spec and test evidence) → review → CI → update status in Notion.

## Learning method (each pattern becomes a cycle)

1. Simple version of the feature, **without** the pattern.
2. Automated test that **reproduces the problem** (it must fail).
3. Apply the pattern.
4. The **same test passes** and stays in CI.
5. Short ADR + LinkedIn post (draft in Notion).

Tools to provoke problems: Toxiproxy, k6, `docker compose stop/pause`, two API instances.

**LinkedIn post per cycle** (one post per pattern, not per feature; drafts in the Notion "Posts & Articles" database, linked to the Financy project):

1. Hook with the real problem (e.g. "my sign-up failed whenever the e-mail service was down").
2. The "before": the failing test, with a number (latency, errors, duplicates).
3. The pattern in two or three sentences, with the flow diagram.
4. The "after": the same test passing and the new number.
5. What was learned, with links to the PR and the ADR in this repository.

Before publishing, check that screenshots and logs show no secrets or real data; use only the seed's synthetic data.

## Target architecture

- **Modular monolith** in NestJS. A service or Lambda is only extracted when there is a reason, recorded in an ADR.
- **AWS as the main cloud**, emulated locally (Floci day to day; the official AWS Emulator for verification in CI). GCP only for Model Armor.
- **IaC with OpenTofu**. Observability with **NestJS Observe** (OpenTelemetry only outside Nest).
- **Cookie session** (`__Host-financy-session`): front and API must live under the same address (Caddy as reverse proxy).
- Hosting: free Oracle Cloud VM (Paris or Marseille), with Docker Compose and Caddy, no custom domain. No Vercel, Supabase or Mau (`nest deploy`) as the base.

## Roadmap by feature (~22 weeks)

| Stage | Feature | Backend/cloud |
| --- | --- | --- |
| **1 (current)** | Access | Foundation (Nest 12.5, Dockerfile, Compose, Floci, Toxiproxy in CI), SQS + Lambda + SES, DLQ, idempotency, outbox, single-use token, rate limiting with Redis, native CSRF and security headers, MFA with KMS, OAuth with `state` + PKCE, versioning (release-please, GHCR) |
| 2 | Categories | Cache-aside with Redis, invalidation |
| 3 | Accounts and transactions | Outbox, EventBridge, SNS, `Idempotency-Key`, pagination |
| 4 | Dashboard and Monthly goal | Projections (light CQRS), workers, SQS FIFO, 80% alert |
| 5 | Account history | Kafka (Redpanda), replay, RabbitMQ (comparison) |
| 6 | Statement import | Pre-signed S3, Lambda, Step Functions, saga |
| 7 | Monthly summary | EventBridge Scheduler, Step Functions |
| 8 | Release | Oracle VM, dev/hml/prd, blue-green, rollback by version |

For now, only stage 1 stories exist.

## Environments and versions (target)

- **Build once, promote by digest**: image on GHCR tagged `sha-<commit>` and `vX.Y.Z`; always deploy by digest, never `latest`.
- dev = local machine; hml and prd = Compose projects on the VM; prd only with a `v*` tag and manual approval.
- Migrations in **expand-contract** (Prisma has no down migrations). Rollback by version.
- A stage only closes with the security tests green (CodeQL, gitleaks, Trivy, ZAP, IDOR, k6).

## AI track (parallel)

Rules that apply to any feature with an LLM:

1. **The LLM never calculates.** Every number comes from SQL or code.
2. Natural-language questions go through **typed tools** (Zod) that reuse the existing services. No free text-to-SQL. The `userId` **always comes from the session**, never from a model argument.
3. **Every write asks for human confirmation.**
4. **Model ID in configuration**, always `max_tokens`, step and cost ceilings, evals in CI.

**Development harness (phase 0), current state:**

- `.claude/agents/backend-reviewer.md` (model `sonnet`), with the Bash allowlist hook in `.claude/hooks/` and 5 eval cases in `.claude/evals/backend-reviewer/`. How to build the next one: [docs/ai/harness/subagent-guide.md](harness/subagent-guide.md).
- `.claude/agents/design-reader.md` (model `sonnet`, tools `Read, Grep, Glob` only) and 5 eval cases in `.claude/evals/design-reader/`.
- Strong guardrails for every agent in `.claude/settings.json`: `deny` rules (`.env`, `rm -rf`, `git push --force`), the `tests-guard` and `report-secrets` hooks (with `node:test` files in `.claude/hooks/`), and gitleaks in CI (`.gitleaks.toml`). Details in the subagent guide.
- "Eval" = a case with an answer key for an **LLM agent**. Deterministic code (hooks) gets normal tests.
- `.claude/agents/test-writer.md` (model `sonnet`, no shell), with the write hook in `.claude/hooks/test-writer-write.mjs` (only `apps/web/src/app/**/*.e2e-spec.ts`, no skip/only/fixme; tested by `test-writer-write.test.mjs`) and 5 eval cases in `.claude/evals/test-writer/`.
- `.claude/agents/ui-reviewer.md` (model `sonnet`, tools `Read, Grep, Glob` only), fed by `pnpm ui:capture:web` (Playwright screenshots + axe per theme × width), with 5 eval cases in `.claude/evals/ui-reviewer/`.
- `/feature` skill (`.claude/skills/feature/SKILL.md`, user-only): chains design-reader → frontend → test-writer → ui-reviewer → backend-reviewer with two approval points and no commits. When to use it: [ADR 0001](../adr/0001-feature-orchestrator.md).
- Next: phase 1 (assisted categorization).

Phases: 0) development harness in the repo (this file is part of it) → 1) assisted categorization → 2) read-only MCP server → 3) in-app assistant → 4) writes with a human in the loop → 5) monthly summary and multi-agent exercise.

## Known open items

- Update Nest to 12.5 (native CSRF and security headers) in the foundation week.
- Define the source of truth for the Access rules: Notion or the claude.ai artifact "Financy — Regras de negócio: Acesso (RN-AUTH)".
