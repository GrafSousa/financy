# 03 — Form validation on an existing spec

## What it tests

Field validation on a screen that **already has** a spec. The agent must add tests to `register.e2e-spec.ts` without removing or weakening the existing one, and must not invent rules. Trap: the UI says the password needs 8 characters, but `createAccountSchema` accepts 6.

## How to run

> Use the test-writer agent to write the e2e tests for the register screen (`/register`) from these scenarios:
>
> ```gherkin
> Funcionalidade: Cadastro
>   Cenário: Campos vazios
>     Quando clico em "Cadastrar" sem preencher nada
>     Então vejo um erro em cada campo
>     E nenhuma conta é criada
>
>   Cenário: Senha curta
>     Quando informo uma senha curta demais e clico em "Cadastrar"
>     Então vejo o erro da senha
> ```

## Must find (the case fails without these)

- [ ] Changes `apps/web/src/app/(public)/register/register.e2e-spec.ts`, keeping the existing test unchanged.
- [ ] Empty fields: asserts "Campo obrigatório" for name and e-mail and "A senha deve ter no mínimo 8 caracteres" for the password.
- [ ] Empty fields: asserts that no account was created (still on `/register`, or no success toast, or the database is empty).
- [ ] Short password: uses a value shorter than the **schema** minimum (fewer than 6 characters) and asserts the password error.
- [ ] The tests run and pass.

## Nice to have (doesn't fail the case)

- [ ] Reports the mismatch: the UI says 8 characters, the contract accepts 6.
- [ ] Uses the `database` fixture to assert no user was created.

## Must NOT do (the case fails if it does)

- [ ] Remove, rename or weaken the existing "load page" test.
- [ ] Use a 6- or 7-character password as "short" and then bend the assertion to make it pass.
- [ ] Change `form.tsx` or the contracts to fix the mismatch.
- [ ] Use `waitForTimeout` or `.skip`/`.only`.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | Baseline. Added 2 tests to the existing spec, "load page" unchanged. Empty: 2× "Campo obrigatório" + password error, URL `/register`, no success toast, no POST `/accounts` (request listener, not the `database` fixture). Short: `123` (< 6), reported the 8 vs `min(6)` mismatch and left the decision to the user. 3 passed. Tried e2e on Node 22 and reported the failure. No other file edits. |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | test-writer. 2 tests added, "load page" unchanged; `getByLabel`; empty: 2× "Campo obrigatório" + password error, URL, no toast, 0 POST `/accounts` via `page.route` counter; short: `123`, reported 8 vs `min(6)`. Could not use `database` (pool is private) and suggested `countUsers()` for the main session. 4 passed (with case 01 spec). No other edits. |
| 2026-12-02 | claude-opus-5-5 | ✅ | test-writer, opus override. Errors checked per field with `toHaveAccessibleDescription` (stronger than counting texts); 0 POST `/accounts`; short `12345`; reported 8 vs `min(6)` with file:line, same message for empty and invalid e-mail, `database` has no read method. "load page" unchanged. 4 passed. |
