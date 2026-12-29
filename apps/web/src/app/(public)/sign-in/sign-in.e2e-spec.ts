import { e2eEnv } from '@/tests/e2e/env';
import { expect, test, testUser } from '@/tests/e2e/fixtures/test';

const messages = {
  credentials:
    'E-mail ou senha incorretos. Confira os dados ou recupere sua senha.',
  locked: 'Muitas tentativas. Por segurança, tente de novo em 15 minutos.',
  network: 'Não foi possível conectar. Confira sua internet e tente de novo.',
};

test.describe('e2e: Sign-in page', () => {
  test('page loads', async ({ page }) => {
    await page.goto('/sign-in');

    await expect(
      page.getByRole('heading', { name: 'Bem-vindo de volta' }),
    ).toBeVisible();
    await expect(page.getByText('Entre para ver suas finanças.')).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Senha', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Continuar com Google' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Continuar com GitHub' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Criar conta' })).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Esqueci minha senha' }),
    ).toBeVisible();
  });

  test('empty submit shows required errors', async ({ page }) => {
    await page.goto('/sign-in');

    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByText('Informe seu e-mail.')).toBeVisible();
    await expect(page.getByText('Informe sua senha.')).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page.getByLabel('E-mail', { exact: true })).toBeFocused();
  });

  test('invalid e-mail on blur shows an error that clears on typing', async ({
    page,
  }) => {
    await page.goto('/sign-in');

    const email = page.getByLabel('E-mail', { exact: true });
    await email.fill('nome@');
    await email.blur();

    await expect(
      page.getByText('Use um e-mail válido, como nome@exemplo.com.'),
    ).toBeVisible();

    await email.pressSequentially('x');

    await expect(
      page.getByText('Use um e-mail válido, como nome@exemplo.com.'),
    ).toBeHidden();
  });

  test('show and hide password', async ({ page }) => {
    await page.goto('/sign-in');

    const password = page.getByLabel('Senha', { exact: true });
    await expect(password).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Mostrar senha' }).click();

    await expect(password).toHaveAttribute('type', 'text');
    await expect(
      page.getByRole('button', { name: 'Ocultar senha' }),
    ).toBeVisible();
  });

  test('mascot reacts to the password toggle after a failed submit', async ({
    page,
  }) => {
    await page.goto('/sign-in');
    // The mascot is aria-hidden: its mood is only observable through data-mood.
    const mascot = page.locator('[data-mood]');

    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(mascot).toHaveAttribute('data-mood', 'error');

    await page.getByRole('button', { name: 'Mostrar senha' }).click();
    await expect(mascot).toHaveAttribute('data-mood', 'shy');

    await page.getByRole('button', { name: 'Ocultar senha' }).click();
    await expect(mascot).toHaveAttribute('data-mood', 'idle');
  });

  test('wrong credentials show an alert', async ({ page }) => {
    const created = await page.request.post(
      `${e2eEnv.NEXT_PUBLIC_API_URL}/accounts`,
      { data: testUser },
    );
    expect(created.ok()).toBe(true);

    await page.goto('/sign-in');
    await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
    await page.getByLabel('Senha', { exact: true }).fill('wrong-value-123');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.credentials }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test('success shows "Tudo certo" and lands on the dashboard', async ({
    page,
  }) => {
    const created = await page.request.post(
      `${e2eEnv.NEXT_PUBLIC_API_URL}/accounts`,
      { data: testUser },
    );
    expect(created.ok()).toBe(true);

    await page.goto('/sign-in');
    await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
    await page
      .getByLabel('Senha', { exact: true })
      .fill(testUser.password);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('button', { name: 'Tudo certo' })).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('too many attempts (429) shows an alert', async ({ page }) => {
    // Intercepted: the API does not return 429 (lockout) yet; this is the agreed contract.
    await page.route('**/sessions', (route) =>
      route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Too Many Requests' }),
      }),
    );

    await page.goto('/sign-in');
    await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
    await page
      .getByLabel('Senha', { exact: true })
      .fill(testUser.password);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.locked }),
    ).toBeVisible();
  });

  test('unconfirmed e-mail (403) goes to confirm-email', async ({ page }) => {
    // Intercepted: the API does not return 403 (unconfirmed e-mail) yet; this is the agreed contract.
    await page.route('**/sessions', (route) =>
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Forbidden' }),
      }),
    );

    await page.goto('/sign-in');
    await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
    await page
      .getByLabel('Senha', { exact: true })
      .fill(testUser.password);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page).toHaveURL(/\/confirm-email$/);
    await expect(
      page.getByRole('heading', { name: 'Confirme seu e-mail' }),
    ).toBeVisible();
  });

  test('network failure shows an alert and keeps the e-mail', async ({
    page,
  }) => {
    // Request aborted on POST /sessions to simulate the API being unreachable.
    await page.route('**/sessions', (route) => route.abort());

    await page.goto('/sign-in');
    await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
    await page
      .getByLabel('Senha', { exact: true })
      .fill(testUser.password);
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(
      page.getByRole('alert').filter({ hasText: messages.network }),
    ).toBeVisible();
    await expect(page.getByLabel('E-mail', { exact: true })).toHaveValue(
      testUser.email,
    );
  });

  test('create account link goes to register @any', async ({ page }) => {
    await page.goto('/sign-in');

    await page.getByRole('link', { name: 'Criar conta' }).click();

    await expect(page).toHaveURL(/\/register$/);
  });
});
