import { test, expect } from '@/tests/e2e/fixtures/test';

const themes = ['ludica', 'sobria'] as const;

for (const theme of themes) {
  test.describe(`e2e: Categories page (${theme})`, () => {
    test.use({ theme });

    test("shows the user's categories", { tag: '@any' }, async ({
      page,
      signIn,
      createCategory,
    }) => {
      // Given I am signed in and have the categories "Mercado" and "Transporte"
      await signIn();
      await createCategory({
        name: 'mercado',
        description: 'compras do mês',
        icon: 'shopping-cart',
        color: 'green-base',
      });
      await createCategory({
        name: 'transporte',
        description: 'ônibus e metrô',
        icon: 'car-front',
        color: 'blue-base',
      });

      // When I open the categories screen
      await page.goto('/categories');

      // Then I see both cards, with name and description
      // (the name also appears in the card tag, hence .first())
      await expect(page.getByText('mercado').first()).toBeVisible();
      await expect(
        page.getByText('compras do mês', { exact: true }),
      ).toBeVisible();
      await expect(page.getByText('transporte').first()).toBeVisible();
      await expect(
        page.getByText('ônibus e metrô', { exact: true }),
      ).toBeVisible();

      // And the total of categories shows 2
      await expect(page.getByText('Total de categorias')).toBeVisible();
      await expect(page.getByText('2', { exact: true })).toBeVisible();
    });

    test(
      'reaches categories through the main navigation on mobile',
      { tag: '@mobile' },
      async ({ page, signIn }) => {
        await signIn();

        await page
          .getByRole('navigation', { name: 'Principal' })
          .getByRole('link', { name: 'Categorias' })
          .click();

        await expect(page).toHaveURL(/\/categories$/);
        await expect(
          page.getByRole('heading', { name: 'Categorias', level: 1 }),
        ).toBeVisible();
        await expect(
          page
            .getByRole('navigation', { name: 'Principal' })
            .getByRole('link', { name: 'Categorias' }),
        ).toHaveAttribute('aria-current', 'page');
      },
    );

    test('reaches categories through the top menu on desktop', async ({
      page,
      signIn,
    }) => {
      await signIn();

      await page
        .getByRole('banner')
        .getByRole('link', { name: 'Categorias' })
        .click();

      await expect(page).toHaveURL(/\/categories$/);
      await expect(page.getByText('Total de transações')).toBeVisible();
      await expect(page.getByText('Categoria mais utilizada')).toBeVisible();
    });
  });
}
