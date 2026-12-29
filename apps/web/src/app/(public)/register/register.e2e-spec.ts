import { randomUUID } from 'node:crypto';
import type { Page } from '@playwright/test';

import { expect, test } from '@/tests/e2e/fixtures/test';

const messages = {
  nameRequired: 'Informe seu nome.',
  nameShort: 'Use pelo menos 3 letras.',
  emailRequired: 'Informe seu e-mail.',
  emailInvalid: 'Use um e-mail válido, como nome@exemplo.com.',
  passwordRequired: 'Crie uma senha.',
  passwordShort: 'Use pelo menos 15 caracteres.',
  passwordHelp:
    'Use pelo menos 15 caracteres. Uma frase fácil de lembrar funciona bem.',
  confirmRequired: 'Repita a senha.',
  confirmMismatch: 'As senhas não coincidem.',
  rateLimited:
    'Muitas tentativas de cadastro a partir desta rede. Tente de novo em 1 hora.',
  network: 'Não foi possível conectar. Confira sua internet e tente de novo.',
  failed: 'Não foi possível criar sua conta. Confira os dados e tente de novo.',
};

function newUser() {
  return {
    name: 'John Doe',
    email: `register-${randomUUID()}@test.com`,
    password: 'uma frase longa de teste',
  };
}

const nameInput = (page: Page) =>
  page.getByLabel('Nome completo', { exact: true });
const emailInput = (page: Page) => page.getByLabel('E-mail', { exact: true });
const passwordInput = (page: Page) =>
  page.getByLabel('Senha', { exact: true });
const confirmInput = (page: Page) =>
  page.getByLabel('Confirmar senha', { exact: true });
const submitButton = (page: Page) =>
  page.getByRole('button', { name: 'Criar conta' });

async function fillForm(page: Page, user: ReturnType<typeof newUser>) {
  await nameInput(page).fill(user.name);
  await emailInput(page).fill(user.email);
  await passwordInput(page).fill(user.password);
  await confirmInput(page).fill(user.password);
}

async function mockAccountsStatus(page: Page, status: number) {
  await page.route('**/accounts', (route) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Mocked error' }),
    }),
  );
}

async function expectFormKept(page: Page, user: ReturnType<typeof newUser>) {
  await expect(nameInput(page)).toHaveValue(user.name);
  await expect(emailInput(page)).toHaveValue(user.email);
  await expect(passwordInput(page)).toHaveValue(user.password);
  await expect(confirmInput(page)).toHaveValue(user.password);
}

test.describe('e2e: Register page', () => {
  test('load page', async ({ page }) => {
    const response = await page.goto('/register');

    expect(response?.ok()).toBe(true);

    await expect(
      page.getByRole('heading', { name: 'Criar conta' }),
    ).toBeVisible();
    await expect(
      page.getByText('Comece a organizar suas finanças.'),
    ).toBeVisible();
    await expect(nameInput(page)).toBeVisible();
    await expect(emailInput(page)).toBeVisible();
    await expect(passwordInput(page)).toBeVisible();
    await expect(confirmInput(page)).toBeVisible();
    await expect(page.getByText(messages.passwordHelp)).toBeVisible();
    await expect(submitButton(page)).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Continuar com Google' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Continuar com GitHub' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Fazer login' }),
    ).toBeVisible();
  });

  test('empty submit shows required errors', async ({ page }) => {
    await page.goto('/register');

    await submitButton(page).click();

    for (const message of [
      messages.nameRequired,
      messages.emailRequired,
      messages.passwordRequired,
      messages.confirmRequired,
    ]) {
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    }
    await expect(nameInput(page)).toBeFocused();
    await expect(nameInput(page)).toHaveAttribute('aria-invalid', 'true');
  });

  test('format errors', async ({ page }) => {
    await page.goto('/register');

    await nameInput(page).fill('Al');
    await emailInput(page).fill('nome@');
    await passwordInput(page).fill('curta');
    await submitButton(page).click();

    for (const message of [
      messages.nameShort,
      messages.emailInvalid,
      messages.passwordShort,
    ]) {
      await expect(page.getByText(message, { exact: true })).toBeVisible();
    }
  });

  test('passwords do not match', async ({ page }) => {
    await page.goto('/register');

    await fillForm(page, newUser());
    await confirmInput(page).fill('outra frase longa de teste');
    await submitButton(page).click();

    await expect(
      page.getByText(messages.confirmMismatch, { exact: true }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('error clears while typing', async ({ page }) => {
    await page.goto('/register');

    await submitButton(page).click();
    const error = page.getByText(messages.nameRequired, { exact: true });
    await expect(error).toBeVisible();

    await nameInput(page).pressSequentially('J');

    await expect(error).toBeHidden();
  });

  test('password strength meter', async ({ page }) => {
    await page.goto('/register');

    await passwordInput(page).fill('a'.repeat(5));
    await expect(page.getByText('Força da senha: Fraca')).toBeVisible();

    await passwordInput(page).fill('a'.repeat(16));
    await expect(page.getByText('Força da senha: Média')).toBeVisible();

    await passwordInput(page).fill('a'.repeat(22));
    await expect(page.getByText('Força da senha: Forte')).toBeVisible();
  });

  test('show and hide password', async ({ page }) => {
    await page.goto('/register');

    await expect(passwordInput(page)).toHaveAttribute('type', 'password');
    await expect(confirmInput(page)).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Mostrar senha' }).first().click();

    await expect(passwordInput(page)).toHaveAttribute('type', 'text');
    await expect(confirmInput(page)).toHaveAttribute('type', 'text');
    await expect(
      page.getByRole('button', { name: 'Ocultar senha' }).first(),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Ocultar senha' }).first().click();

    await expect(passwordInput(page)).toHaveAttribute('type', 'password');
    await expect(confirmInput(page)).toHaveAttribute('type', 'password');
  });

  test('mascot reacts to the password toggle after a failed submit', async ({
    page,
  }) => {
    await page.goto('/register');
    // The mascot is aria-hidden: its mood is only observable through data-mood.
    const mascot = page.locator('[data-mood]');

    await submitButton(page).click();
    await expect(mascot).toHaveAttribute('data-mood', 'error');

    await page.getByRole('button', { name: 'Mostrar senha' }).first().click();
    await expect(mascot).toHaveAttribute('data-mood', 'shy');

    await page.getByRole('button', { name: 'Ocultar senha' }).first().click();
    await expect(mascot).toHaveAttribute('data-mood', 'idle');
  });

  test('successful sign-up goes to confirm e-mail', async ({ page }) => {
    await page.goto('/register');

    await fillForm(page, newUser());
    await submitButton(page).click();

    await expect(
      page.getByRole('button', { name: 'Conta criada!' }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/confirm-email$/);
    await expect(
      page.getByRole('heading', { name: 'Confirme seu e-mail' }),
    ).toBeVisible();
  });

  test('too many attempts (429) shows an alert', async ({ page }) => {
    // Intercepted: the API does not return 429 (rate limit) yet; this is the agreed contract.
    await mockAccountsStatus(page, 429);

    await page.goto('/register');
    await fillForm(page, newUser());
    await submitButton(page).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.rateLimited }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('server error (500) shows an alert and keeps the values', async ({
    page,
  }) => {
    await mockAccountsStatus(page, 500);
    const user = newUser();

    await page.goto('/register');
    await fillForm(page, user);
    await submitButton(page).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.network }),
    ).toBeVisible();
    await expectFormKept(page, user);
  });

  test('network failure shows an alert and keeps the values', async ({
    page,
  }) => {
    // Request aborted on POST /accounts to simulate the API being unreachable.
    await page.route('**/accounts', (route) => route.abort());
    const user = newUser();

    await page.goto('/register');
    await fillForm(page, user);
    await submitButton(page).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.network }),
    ).toBeVisible();
    await expectFormKept(page, user);
  });

  test('other API errors are shown, not hidden', async ({ page }) => {
    await mockAccountsStatus(page, 409);

    await page.goto('/register');
    await fillForm(page, newUser());
    await submitButton(page).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.failed }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });

  test('sign-in link goes to sign-in @any', async ({ page }) => {
    await page.goto('/register');

    await page.getByRole('link', { name: 'Fazer login' }).click();

    await expect(page).toHaveURL(/\/sign-in$/);
  });
});
