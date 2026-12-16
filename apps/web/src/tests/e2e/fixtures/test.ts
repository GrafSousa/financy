import type { CreateCategoryRequest } from '@financy/contracts';
import { test as base, expect } from '@playwright/test';

import { THEME_COOKIE, type Theme } from '@/lib/theme';

import { E2EDatabase } from '../database';
import { e2eEnv } from '../env';

export const testUser = {
  name: 'John Doe',
  email: 'johndoe@test.com',
  password: '12345678',
};

type MyFixtures = {
  cleanDatabase: void;
  theme: Theme | undefined;
  signIn: () => Promise<typeof testUser>;
  /** Creates a category for the signed-in user through the API (call signIn first). */
  createCategory: (category: CreateCategoryRequest) => Promise<void>;
};

interface WorkerFixtures {
  database: E2EDatabase;
}

export const test = base.extend<MyFixtures, WorkerFixtures>({
  database: [
    async ({}, use) => {
      const database = E2EDatabase.create({
        connectionString: e2eEnv.DATABASE_URL,
        databaseName: e2eEnv.POSTGRES_DB,
      });

      await database.validate();

      await use(database);

      await database.close();
    },
    {
      scope: 'worker',
    },
  ],

  cleanDatabase: [
    async ({ database }, use) => {
      await database.clean();

      await use();
    },
    {
      auto: true,
    },
  ],

  theme: [undefined, { option: true }],

  context: async ({ context, theme }, provide) => {
    if (theme) {
      await context.addCookies([
        { name: THEME_COOKIE, value: theme, url: e2eEnv.E2E_BASE_URL },
      ]);
    }

    await provide(context);
  },

  signIn: async ({ page }, provide) => {
    await provide(async () => {
      const created = await page.request.post(
        `${e2eEnv.NEXT_PUBLIC_API_URL}/accounts`,
        { data: testUser },
      );
      expect(created.ok()).toBe(true);

      await page.goto('/sign-in');
      await page.getByLabel('E-mail', { exact: true }).fill(testUser.email);
      await page.getByLabel('Senha', { exact: true }).fill(testUser.password);
      await page.getByRole('button', { name: 'Entrar' }).click();

      await expect(page).toHaveURL(/\/dashboard$/);

      return testUser;
    });
  },

  // page.request shares the browser context, so it sends the session cookie set at sign-in.
  createCategory: async ({ page }, provide) => {
    await provide(async (category) => {
      const created = await page.request.post(
        `${e2eEnv.NEXT_PUBLIC_API_URL}/category`,
        { data: category },
      );
      expect(created.ok()).toBe(true);
    });
  },
});

export { expect } from '@playwright/test';
