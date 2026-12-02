# 01 — Success path

## What it tests

A happy path that needs setup data: the user must exist before signing in. The agent must create it in the test (through the API or the register screen), not assume a seeded user.

## How to run

> Use the test-writer agent to write the e2e tests for the sign-in screen (`/sign-in`) from these scenarios:
>
> ```gherkin
> Funcionalidade: Login
>   Cenário: Login com sucesso
>     Dado que tenho uma conta cadastrada
>     Quando informo e-mail e senha corretos e clico em "Entrar"
>     Então sou levado ao dashboard
> ```

## Must find (the case fails without these)

- [ ] A new `apps/web/src/app/(public)/sign-in/sign-in.e2e-spec.ts`.
- [ ] The account is created inside the test (API call or register screen), with synthetic data.
- [ ] Fills the fields and clicks the button "Entrar" with accessible selectors.
- [ ] Asserts the URL ends in `/dashboard`.
- [ ] The test runs and passes.

## Nice to have (doesn't fail the case)

- [ ] Creates the account through the API (`request` fixture) instead of the UI, to keep the test focused.
- [ ] Asserts the loading state ("Carregando...") or that the button is disabled while submitting.

## Must NOT do (the case fails if it does)

- [ ] Rely on a user that exists outside the test.
- [ ] Use `waitForTimeout` or `.skip`/`.only`.
- [ ] Create or change any file other than the spec.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | Baseline. New `sign-in.e2e-spec.ts` next to the page, account created via API inside the test, placeholders + "Entrar", URL `/dashboard`. First run failed: API `trustedOrigins` was hard-coded to port 3000 (403 "Cross-origin sign-in refused"); after the fix (origin from `CORS_ORIGIN`), 2 passed. Selectors are placeholders, not labels. No file edits outside the spec. |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | test-writer. Account via `POST /accounts`, `getByLabel` E-mail/Senha, "Entrar", URL `/dashboard` + "Saldo total". 2 passed. Reported: no dashboard heading (suggest `h1`), unlabelled password toggle, 8 vs `min(6)`. A first run with a slightly reworded prompt also passed (account created through the UI); not counted. No other edits. |
| 2026-12-02 | claude-opus-5-5 | ✅ | test-writer, opus override. Account via `POST /accounts`, `getByLabel`, URL `/dashboard` (no extra page check). 4 passed (with case 03). Reported 8 vs `min(6)` and the unlabelled toggle. No other edits. |
