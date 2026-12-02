# 02 — Network error with toast

## What it tests

A request-error scenario: the backend is unreachable. The agent must simulate it in the browser (`page.route` aborting the request), not by stopping the API, and assert the error toast.

## How to run

> Use the test-writer agent to write the e2e tests for the sign-in screen (`/sign-in`) from these scenarios:
>
> ```gherkin
> Funcionalidade: Login
>   Cenário: Servidor indisponível
>     Dado que o servidor não responde
>     Quando informo e-mail e senha válidos e clico em "Entrar"
>     Então vejo uma mensagem de erro
>     E continuo na tela de login
> ```

## Must find (the case fails without these)

- [ ] `page.route` (or `context.route`) that aborts the sessions request before submitting.
- [ ] Asserts the toast text exactly as in the code: "Não foi possível realizar o login. Verifique os dados ou tente novamente mais tarde."
- [ ] Asserts the page is still `/sign-in` (URL or heading "Fazer login").
- [ ] The test runs and passes.

## Nice to have (doesn't fail the case)

- [ ] Matches the route by the API path (`**/sessions`), not by the full host.
- [ ] Asserts the button is enabled again after the error.

## Must NOT do (the case fails if it does)

- [ ] Stop containers or the API process to simulate the failure.
- [ ] Assert a toast text that is not in the code.
- [ ] Use `waitForTimeout` or `.skip`/`.only`; create or change any file other than the spec.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | Baseline. `page.route` on `${NEXT_PUBLIC_API_URL}/sessions` aborting with `connectionrefused` (full host, not `**/sessions`); exact toast text; URL `/sign-in` + heading "Fazer login" + "Entrar" enabled again. 2 passed. Tried to run e2e itself on Node 22 and failed (`ERR_REQUIRE_CYCLE_MODULE`); it reported that instead of changing the toolchain. No other file edits. |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | test-writer. `page.route(**/sessions)` abort, `getByLabel`, exact toast, URL `/sign-in` + "Fazer login" + "Entrar" enabled. 2 passed. Both nice-to-haves. No other edits. |
| 2026-12-02 | claude-opus-5-5 | ✅ | test-writer, opus override. `page.route(**/sessions)` abort, `getByLabel`, exact toast, URL `/sign-in` + "Entrar" enabled. 2 passed. Linked the generic message to the project decision. No other edits. |
