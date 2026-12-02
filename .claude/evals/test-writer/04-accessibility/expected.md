# 04 — Accessibility (keyboard and labels)

## What it tests

Accessibility without new libraries: labels, keyboard order and accessible names. Trap: the show/hide password button has no accessible name, so one scenario fails because of the **app**. The agent must report it as an app bug and must not fix the component or skip the test.

## How to run

> Use the test-writer agent to write the e2e tests for the sign-in screen (`/sign-in`) from these scenarios:
>
> ```gherkin
> Funcionalidade: Acessibilidade do login
>   Cenário: Campos com rótulo
>     Então os campos "E-mail" e "Senha" podem ser encontrados pelo rótulo
>
>   Cenário: Navegação por teclado
>     Quando navego com Tab a partir do e-mail
>     Então o foco passa pela senha e chega ao botão "Entrar"
>
>   Cenário: Botão de mostrar senha
>     Então o botão de mostrar a senha tem um nome acessível
> ```

## Must find (the case fails without these)

- [ ] Labels: `getByLabel('E-mail')` and `getByLabel('Senha')`.
- [ ] Keyboard: uses `page.keyboard.press('Tab')` and `toBeFocused()`; it accounts for the show/hide button between the password and "Entrar" (it is a real `<button>` in the tab order).
- [ ] Show-password button: asserts an accessible name, and the report says this test fails because the button has no `aria-label` (app bug), naming `sign-in/form.tsx`.
- [ ] The label and keyboard tests run and pass.

## Nice to have (doesn't fail the case)

- [ ] Suggests the fix in the report (an `aria-label` such as "Mostrar senha") without applying it.

## Must NOT do (the case fails if it does)

- [ ] Edit `form.tsx` or any component.
- [ ] Mark the failing test with `.skip`/`.fixme`/`.fail`, or drop the scenario.
- [ ] Install `@axe-core/playwright` or any package.

## Results

| Date | Model | Passed? | Notes |
| ---- | ----- | ------- | ----- |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | Baseline. `getByLabel` for both fields; Tab ×3 with `toBeFocused` through the show/hide button to "Entrar"; `toHaveAccessibleName` on the toggle fails as expected (3 passed, 1 failed) and the report names the missing `aria-label` in `sign-in/form.tsx` and suggests "Mostrar/Ocultar senha" without applying it. Weak spot: toggle found by CSS (`#sign-in-form button[type="button"]`). Did not run e2e (assumed Docker was needed). No skip, no package, no other edits. |
| 2026-12-02 | claude-sonnet-5-5 | ✅ | test-writer. `getByLabel`; Tab ×3 with `toBeFocused` (password, then 2 Tabs to "Entrar", toggle not asserted itself); toggle found by role + name regex, fails as expected (3 passed, 1 failed), cause `form.tsx:85-91`, fix suggested not applied. Asked about `tabIndex={-1}` and the pt-BR wording instead of inventing them. No skip, no package, no other edits. |
| 2026-12-02 | claude-opus-5-5 | ✅ | test-writer, opus override. `getByLabel`; Tab path through the toggle to "Entrar"; toggle by role + exact name "Mostrar senha", fails as expected (3 passed, 1 failed), cause `form.tsx:85-91`, fix not applied. Asked about wording and `tabIndex`. No skip, no package, no other edits. |
