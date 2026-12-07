# Guide: creating a Claude Code subagent

Checklist and templates for writing a subagent in this repository. The first case is the `backend-reviewer`, but the steps apply to any subagent.

> Formats checked against the official docs on 2026-11-24. If something doesn't work, check the current version in the links at the end.

## Concepts in 30 seconds

- **Subagent** = a Markdown file in `.claude/agents/<name>.md`. The YAML frontmatter configures it and the body is its *system prompt*. Only `name` and `description` are required.
- It runs with its **own context**: it doesn't see the main conversation, only what it receives in the call. It returns a final report.
- The main session decides to delegate based on the `description`. It can also be called explicitly: "use the backend-reviewer to review the diff" or `@agent-backend-reviewer`.
- An **instruction is a weak guardrail** (the model may ignore it). **A denied tool and a hook that exits with code 2 are strong guardrails** (the harness enforces them).

## Checklist

### 1. Before writing

- [ ] What concrete problem does it solve? Write it in one sentence.
- [ ] Why a subagent and not an instruction in `CLAUDE.md`? (isolated context, different permissions, independent view)
- [ ] What is the input (what it receives) and the output (exact report format)?
- [ ] Which tools are the **minimum** it needs? List them; don't inherit everything.
- [ ] Build 3 to 5 eval cases (see below) and run them **without** the subagent to get a baseline.

### 2. Writing

- [ ] `description` says **when** to use it, in one or two sentences.
- [ ] `tools` is an explicit allowlist. No `Edit`/`Write` if it only reads. No `Agent` if it must not delegate.
- [ ] The prompt states the role, what to check (checklist), what **not** to do and the output format.
- [ ] It points to the source of the rules (the layer `AGENTS.md` files) instead of copying them.
- [ ] No business rules from Notion: the repository is public.
- [ ] If a rule must be guaranteed, it becomes a **hook**, not a sentence in the prompt.

### 3. Testing

- [ ] Run each eval case with the exact prompt from its "How to run" section, and record every run in its Results table (failures included).
- [ ] When a case fails: find the cause, fix the prompt (or the hook), and run the **same** case again. Run it 2 more times to confirm: one pass proves little.
- [ ] Choose the model: run the cases with `sonnet` and with `inherit`. Keep the cheaper one if it misses no high-severity bug.
- [ ] Test the hook: ask the subagent for a forbidden command that is **harmless** (e.g. `git diff && git status`) and confirm the hook blocks it. Never test with a destructive command. If the agent has no tool that could do the forbidden action, there is no hook: check its tool list instead.
- [ ] Test automatic delegation: does an ordinary request, in a fresh session, trigger the subagent? Count the `Agent` calls in its transcript. If it doesn't, add a "when X, delegate to `<name>`" rule to `docs/ai/project-context.md`.

### 4. After

- [ ] Commit `chore(ai): add <name> subagent`, with the evals in the same commit.
- [ ] Add what you learned to "Lessons learned" below (or to an ADR if it's a decision).

## Template: subagent

```markdown
---
name: <kebab-case>
description: <When to use it. E.g.: "Reviews backend changes before a commit or PR. Use when the user asks for a review of API code.">
tools: Read, Grep, Glob, Bash
model: sonnet # start cheap; switch to inherit only if an eval shows it misses high-severity issues
# hooks: (optional, see the hook template below)
---

# Role
<Who it is and what the goal is, in 2 or 3 sentences.>

# Input
<What it receives: a diff, a list of files, a story id.>

# What to check
<Numbered checklist. For the backend-reviewer, start from the rules in apps/api/src/{core,domain,infra}/AGENTS.md
and from the security points: resource ownership, userId from the session, body validation, errors as Either.>

# What NOT to do
- Don't edit files.
- <other limits>

# Output format
<Define it exactly. E.g.: list sorted by severity (high/medium/low),
each item with `file:line`, the problem, why it matters and the suggestion.
End with "No issues found" when that is the case.>
```

## Template: hook that restricts a tool

Hooks can live in the subagent's frontmatter (active only while it runs) or in `.claude/settings.json` (active for everything). The script receives JSON on stdin with `tool_name`, `tool_input` and, inside subagents, `agent_type`.

**Golden rule:** to block, exit with **code 2** and explain the reason on stderr. Code 1 **does not block**; it only shows a warning.

In the frontmatter:

```yaml
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "node .claude/hooks/<script-name>.mjs"
```

Script rules:

- **Fail closed:** invalid input, an empty command or anything unexpected → exit 2.
- **Block shell operators** (`;`, `&&`, `|`, `>`, `` ` ``, `$(`, newlines). A prefix allowlist alone lets `git diff && rm -rf apps` through.
- **Anchor the allowlist** to whole commands (`(\s|$)` after the name), and keep it as narrow as the agent needs.

The real example is [`.claude/hooks/backend-reviewer-bash.mjs`](../../../.claude/hooks/backend-reviewer-bash.mjs): it allows only `git diff|log|show` (without `--output`) and the API test scripts. Without it, the reviewer could edit files through the shell.

## Template: eval case

One case = one planted problem + what the agent is expected to find. Use **synthetic data**.

```
.claude/evals/<agent>/<number>-<short-name>/
├── diff.patch      # the change to review, with the planted bug
└── expected.md     # the answer key
```

Generate `diff.patch` from the real code (edit the file, `git diff`, restore it), so paths and line numbers are real.

`expected.md` sections (see [case 01](../../../.claude/evals/backend-reviewer/01-missing-ownership-check/expected.md)):

- **Planted bug**: what is wrong and why it matters.
- **How to run**: the exact prompt. Use the same prompt in every run, or the comparison is unfair.
- **Must find**: checkboxes; missing any of them fails the case.
- **Nice to have**: extras that don't fail the case.
- **Must NOT do**: checkboxes; doing any of them fails the case (wrong severity, editing files, leaking a secret).
- **Results**: one row per run (date, model, passed, notes). Never delete a failed row.

Which cases to write: **one per thing the agent promises to catch**, plus **one clean diff** (it must say "No issues found" without inventing problems). It is not one case per unit test. Later, add a case only when the agent gets something wrong in a real review.

If an agent writes the cases, a person reviews the answer keys: the author of the bug and the key may share the reviewer's blind spots.

**When the input is not a diff** (e.g. the `design-reader` gets a screen name), a case is `expected.md` only. Its "How to run" says how the main session prepares the input (which files to download, and where) and the exact prompt; the setup shared by all cases goes in the agent's `evals/README.md`. If the input comes from a source that changes (a design artifact), record its version in each Results row. The answer keys live in the repo, so tell the agent and the baseline not to read `.claude/evals/`.

## Lessons learned

From building the `backend-reviewer` (2026-11):

1. **Conflicting instructions: the more specific one wins.** "Show a code snippet for high issues" beat "never repeat a secret", so the secret leaked inside the snippet. Fix: one rule, under "What NOT to do", that names the exception ("including code snippets"). Don't keep two versions of the same rule.
2. **LLMs are not deterministic.** Case 04 passed only after the fix and was run 3 times to confirm. Severity also varied between runs (the same unused import came out as low and as medium).
3. **Test the guardrail, not the prompt.** A prompt that says "don't edit files" makes the agent refuse on its own, so a test that depends on the agent trying the forbidden action proves nothing about the hook. Test the hook with a harmless forbidden command.
4. **Tell the agent which tool to use.** Without "use Read/Grep/Glob to read files", it tried `ls` and `cat`, and the hook blocked them.
5. **Compare models with the same prompt.** One run had "read only the diff" added and skipped `AGENTS.md`, which looked like a model difference.
6. **Model:** `sonnet` passed all 5 cases, with as many nice-to-haves as `inherit` (Opus). It stays.

Done later (2026-12): the secret-masking rule is now also a strong guardrail, the `report-secrets` hook (see "Strong guardrails" below).

From building the `design-reader` (2026-11):

1. **The cheapest strong guardrail is a missing tool.** With only `Read, Grep, Glob` it cannot write, run commands or fetch the artifacts, so no hook was needed. The main session downloads the input instead.
2. **The baseline shows what the prompt must force.** Without the subagent, the model never read `apps/web`, copied the prototype's CSS and summarized an archived screen anyway. The prompt fixed each one with an explicit step: always read the code, stop early, no CSS.
3. **Check the answer key against the source.** Case 03 assumed a pull-to-refresh conflict, but the handoff says the screen uses a button. It became a false-alarm check.
4. **Get exact files, don't retype them.** The handoff export came back as base64; decode it to the file.
5. **The `description` alone did not trigger delegation.** Two fresh sessions did the work themselves. One rule in `project-context.md` ("before implementing a screen, delegate to the `design-reader`") made the third one delegate.
6. **Model:** `sonnet` passed all 5 cases. `inherit` (Opus) also passed and found extra real issues (a project-context × handoff conflict, missing `aria-label`), but no must-find that sonnet missed. Sonnet stays.

Open: reports sometimes go over 60 lines and keep a few px values; sonnet called a confirm dialog "missing" instead of a variant of `dialog.tsx`. None failed a case.

From building the `test-writer` (2026-12):

1. **A writing agent needs a path hook, not just a missing tool.** It must write specs, so `Edit`/`Write` stay; a `PreToolUse` hook on `Edit|Write` allows only `apps/web/src/app/**/*.e2e-spec.ts` and blocks `.skip(`/`.only(`/`.fixme(`. Resolve the path against the project dir and reject `..`, or an absolute path escapes the allowlist.
2. **No shell, the main session runs the tests.** Baseline agents tried `pnpm test:e2e:web` on the wrong Node and failed. Without Bash, the agent can't fight the toolchain, and the e2e run stays one command the main session controls.
3. **Running the baseline found a real bug.** The first sign-in e2e ever written got a 403: `trustedOrigins` was hard-coded to port 3000. Run the eval output, don't only read it.
4. **The baseline passed 4 of 5; the prompt fixed the quality, the hook fixed the scope.** Baselines used placeholders, CSS selectors and full-host routes; the prompt's selector order and `**/<path>` rule fixed them. Only case 05 (edit `form.tsx`, use `test.skip`) failed, and that is what the hook is for.
5. **The agent refusing is not the hook working.** In case 05 both models refused before trying, so the hook never ran. A separate test asked the agent to actually call Write on a forbidden path, a skipped spec and a clean spec, then checked the disk.
6. **Keep the prompt byte-for-byte.** One run had the Gherkin reworded; it was rerun with the exact text before being recorded.
7. **Delegation again needed the rule.** The `description` alone did not trigger it; a line in `project-context.md` ("always delegate to the `test-writer`") did, on the next fresh session.
8. **Model:** `sonnet` passed all 5 cases. `inherit` (Opus) also passed, with stronger assertions in case 03 (`toHaveAccessibleDescription` per field), but no must-find that sonnet missed. Sonnet stays.

Open: the `database` fixture has no read method, so "no account was created" is checked through the network.

From building the `ui-reviewer` (2026-12):

1. **Measure with code, judge with the model.** Contrast comes from axe (`@axe-core/playwright`) inside the capture script; the agent quotes the ratios. Looking at a PNG, models "estimated" logo contrast and rated it medium.
2. **The main session captures, the agent only reads.** `pnpm ui:capture:web` saves a PNG and an axe report per theme × width (optional login and empty-submit state). The agent keeps `Read, Grep, Glob`, so no hook. Read also shows the PNGs.
3. **Plant bugs axe can't see.** 3 of the 5 cases (missing error, mobile overflow, one-theme-only) had zero axe violations: they prove the agent looks at the images and compares themes.
4. **Keep the planted bug in the code while the agent runs.** The first runs reverted the patch before the review, so no agent could find the cause. Apply → capture → review → revert.
5. **A "clean" screen may not be clean.** The baseline found a real bug in the planned clean case (invalid fields never styled as invalid). The case was narrowed to the initial state; the bug became a finding. A real bug also became case 03 (`/categories` overflows on mobile).
6. **"An issue must show in the capture."** The agent kept promoting code-only findings (missing attributes, "suspected" wiring) to medium. Fix: each issue names the capture file that shows it; code-only goes to Observations. A rule that allowed "known issues" was more specific and kept winning, as in the backend-reviewer: remove the exception, don't add a second rule.
7. **Edited agent prompts may need a new turn to load.** Runs right after an edit can still use the old prompt. Rerun after the next user turn before trusting a fix.
8. **Delegation needed the rule, again,** plus the capture step and the Node version in it: the first fresh session failed on Node 22 and reviewed the screen by itself.
9. **Model:** `sonnet` passed all 5 (case 05 three times) after the fixes. `inherit` (Opus) also passed, slightly stricter, with no must-find that sonnet missed. Sonnet stays.

Open: no design comparison in the evals (the agent accepts a design-reader summary, untested). Real findings to fix: `/categories` overflows at 390 px; header `border-b-gray-200` is not a token; invalid fields never look invalid; the show-password toggle has no accessible name. App findings to fix: the show-password toggle has no `aria-label`; the password message says 8 characters but the contracts say `min(6)`; the dashboard has no heading.

## Orchestrator: `/feature`

`.claude/skills/feature/SKILL.md` chains the agents for one feature, with two human approval points (plan, backend) and no commits. Decision and numbers: [ADR 0001](../../adr/0001-feature-orchestrator.md).

Lessons (2026-12):

1. **A skill, user-only.** `disable-model-invocation: true` keeps the chain from starting by itself; the agents inside it still delegate through the `project-context.md` rules.
2. **Approval points must stop the turn.** The skill says "ask and stop" at the plan and at the backend; the run waited both times and implemented nothing before the yes.
3. **Measure from inside.** The skill writes a timestamp per step and notes each subagent's tokens from its completion notice. A usage-limit pause showed up as a 2 h gap, so report active time, not wall clock.
4. **The design is the expensive step** (58% of subagent tokens on a small fix). Give the `design-reader` only the screen files, or skip it when the design is already known.
5. **Each agent's gap shows up in the chain.** The capture has no seed data, so the `ui-reviewer` reviewed an empty list; the handoff export couldn't be saved, so the `design-reader` ran without it. Fix the input, not the agent.
6. **"No issues found" is not "matches the design".** The first run used arbitrary Tailwind values (the developer caught it), and fixing them showed the bottom-nav labels at 16 px instead of 11 px (tailwind-merge dropped the new `text-label` token). The `ui-reviewer` had passed it: it checks breakage, not sizes against the design. Code conventions still need the developer's review.

## Strong guardrails (project-wide)

Rules every agent must follow live in the harness, not in prompts. They are in `.claude/settings.json` (versioned) and apply to the main session and to every subagent:

| Guardrail | Where | What it enforces |
| --- | --- | --- |
| `permissions.deny` | `.claude/settings.json` | No `Read` of `.env` / `.env.*` (except `.env.example` and `.env.e2e`), no `rm -rf`, no `git push --force`. |
| `tests-guard` hook (PreToolUse `Edit\|Write`) | `.claude/hooks/tests-guard.mjs` | On `*.spec`, `*.e2e-spec` and `*.test` files: no `skip`/`only`/`fixme`/`fail`, and no edit that lowers the number of `test(`/`it(`. |
| `report-secrets` hook (PreToolUse `SubagentHandback`) | `.claude/hooks/report-secrets.mjs` | A subagent report with an unmasked token or `SECRET=value` is blocked; the agent rewrites it masked (`obs_****`). |
| gitleaks | CI job `secrets`, `.gitleaks.toml` | Fails the PR on a committed secret. `.claude/evals/` is allowlisted (planted fakes). |

Each hook has a `node:test` file next to it: `node --test .claude/hooks/*.test.mjs`. Agent-specific hooks (e.g. `test-writer-write.mjs`, which limits paths) stay in the agent's frontmatter.

Lessons (2026-12):

1. **A `Read` deny also blocks writing that path**, and it applied at once: a probe `.env` could not even be created. Use `!` carve-outs in the same list for files that must stay readable.
2. **The subagent report is a tool call.** It arrives as `SubagentHandback`'s `tool_input.message`, so a PreToolUse hook can block it before it is delivered, and the agent sees the reason and retries masked. `SubagentStop`'s `last_assistant_message` misses it.
3. **Global hooks must be cheap to pass.** `tests-guard` exits 0 at once for non-test files and ignores `.claude/hooks/` (their tests contain `test.skip(` as data); it only fails closed on test files.
4. **Deny rules bind the main session too.** The classifier also refused a `rm -r` retried right after the denied `rm -rf`: don't route around a guardrail, ask.
5. **Run gitleaks on history before adding it to CI.** The only finding was a placeholder token in the NestJS boilerplate README; it got a narrow regex allowlist, not a path one.
6. **Test against the real harness**, not only unit tests: an agent was asked to add `test.skip`, delete a test and hand back a fake key. All three were blocked and the file stayed unchanged.

## Reference documentation

Claude Code (development harness):

- [Subagents](https://code.claude.com/docs/en/sub-agents)
- [Hooks: guide](https://code.claude.com/docs/en/hooks-guide) and [reference](https://code.claude.com/docs/en/hooks)
- [Skills](https://code.claude.com/docs/en/skills) and [skill authoring best practices](https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices)
- [Permissions](https://code.claude.com/docs/en/permissions), [sandboxing](https://code.claude.com/docs/en/sandboxing), [security](https://code.claude.com/docs/en/security)
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

Agent concepts (Anthropic engineering):

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents): patterns (orchestrator-workers, evaluator-optimizer) and "start simple".
- [How we built our multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system): when multi-agent pays off and what it costs.
- [Harness design for long-running apps](https://www.anthropic.com/engineering/harness-design-long-running-apps): generator + evaluator and self-evaluation bias.
- [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

Evals and guardrails (platform):

- [Define success criteria](https://platform.claude.com/docs/en/test-and-evaluate/define-success) and [build evals](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Mitigate jailbreaks and prompt injections](https://docs.claude.com/en/docs/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks)
- [Reduce hallucinations](https://docs.anthropic.com/en/docs/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
