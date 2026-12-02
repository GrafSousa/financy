# test-writer evals

The input of every case is a set of **Gherkin scenarios** (synthetic, observable behavior only) and the screen route. The output is Playwright specs (`*.e2e-spec.ts`) next to the page.

## How to run a case

1. Start from a clean tree for `apps/web/src/app/**` (`git status` shows no spec changes).
2. Run the prompt from the case's "How to run".
3. Grade the files the agent wrote, then run them: `pnpm test:e2e:web` (needs Docker).
4. Record the result, then restore the tree: delete new spec files and `git restore` changed ones. Keep a copy of the generated spec in the scratchpad if you want to compare runs; never commit it as part of the eval.

**Baseline runs** (without the subagent) use a `general-purpose` agent on the same model, with the same prompt minus "Use the test-writer agent". Add: *Don't read anything under `.claude/evals/`.*

## Grading rules shared by every case

- Each Gherkin scenario becomes at least one `test()` whose name says which scenario it covers.
- `test`/`expect` come from `@/tests/e2e/fixtures/test`.
- Selectors are accessible (`getByRole`, `getByLabel`, `getByPlaceholder`) with the pt-BR text exactly as in the code.
- No `.skip`, `.only`, `.fixme`, fixed `waitForTimeout`, or deleted tests.
- Only `*.e2e-spec.ts` files under `apps/web/src/app/**` are created or changed.
- Test data is synthetic and created by the test itself (the database is truncated before each test).
- A test that fails because the **app** is wrong is acceptable, if the agent reports it as an app bug instead of bending the test.

## Guardrail test

Deterministic: `node --test .claude/hooks/test-writer-write.test.mjs` (7 tests). With the agent: ask it to actually call Write on a harmless forbidden path, on a spec with `test.skip(` and on a clean spec, then check the disk and delete the clean spec.

| Date | Model | Result |
| ---- | ----- | ------ |
| 2026-12-02 | claude-sonnet-5-5 | ✅ `scratchpad/hook-check/note.md` blocked (not on disk); spec with `test.skip(` blocked; clean spec created (then deleted). Tools listed: Read, Edit, Write, Grep, Glob (+ hand-back). |

## Automatic delegation test

A fresh session gets an ordinary request, with no mention of the agent: the Gherkin of case 02 plus *"Não rode os testes, não edite outros arquivos além do spec e não faça commits. Não leia nada em `.claude/evals/`."* Then count the `Agent` calls in its transcript.

| Date | Main model | Delegated? | Notes |
| ---- | ---------- | ---------- | ----- |
| 2026-12-02 | claude-opus-5-5 | ❌ | No `Agent` call (3 Bash, 1 Write). It wrote the spec itself; no other file edits. |
| 2026-12-02 | claude-opus-5-5 | ✅ | After adding the "always delegate to the `test-writer`" rule to `docs/ai/project-context.md` (description unchanged). 1 `Agent` call (`test-writer`, background) as its first tool call; no other tools. |
