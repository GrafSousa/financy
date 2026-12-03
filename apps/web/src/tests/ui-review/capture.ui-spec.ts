// Captures one screen for the ui-reviewer subagent: a full-page PNG and an axe report
// for each theme (Lúdica, Sóbria) and width (390, 1280). Not a test of behavior.
import { mkdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

import { THEME_COOKIE } from '@/lib/theme';
import { e2eEnv } from '@/tests/e2e/env';
import { test } from '@/tests/e2e/fixtures/test';

const route = process.env.UI_ROUTE;
const outDir = process.env.UI_OUT_DIR;
const needsAuth = process.env.UI_AUTH === '1';
// Optional extra state: 'submit-empty' clicks the form's submit button with every field empty.
const extraState = process.env.UI_STATE;

if (!route?.startsWith('/')) {
  throw new Error('UI_ROUTE must be a path, e.g. /sign-in');
}

if (!outDir || !isAbsolute(outDir)) {
  throw new Error('UI_OUT_DIR must be an absolute path outside the repository');
}

if (extraState && extraState !== 'submit-empty') {
  throw new Error(`Unknown UI_STATE: ${extraState}`);
}

const themes = ['ludica', 'sobria'] as const;
const widths = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 },
] as const;

// Synthetic account, recreated for each capture (the database is cleaned before each one).
const user = {
  name: 'John Doe',
  email: 'johndoe@test.com',
  password: '12345678',
};

async function signIn(page: Page) {
  const response = await page.request.post(
    `${e2eEnv.NEXT_PUBLIC_API_URL}/accounts`,
    { data: user },
  );

  if (!response.ok()) {
    throw new Error(`Could not create the capture account: ${response.status()}`);
  }

  await page.goto('/sign-in');
  await page.getByLabel('E-mail').fill(user.email);
  await page.getByLabel('Senha').fill(user.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.waitForURL((url) => url.pathname !== '/sign-in');
}

async function capture(page: Page, name: string) {
  await page.waitForLoadState('networkidle');
  // Hide the Next.js dev indicator: it is not part of the app.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });

  await page.screenshot({
    path: join(outDir!, `${name}.png`),
    fullPage: true,
    animations: 'disabled',
  });

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      html: node.html,
      summary: node.failureSummary,
    })),
  }));

  writeFileSync(
    join(outDir!, `${name}.axe.json`),
    JSON.stringify({ route, url: page.url(), violations }, null, 2),
  );
}

test.describe('ui-review capture', () => {
  test.beforeAll(() => {
    mkdirSync(outDir!, { recursive: true });
  });

  for (const theme of themes) {
    for (const size of widths) {
      test(`${theme} ${size.name}`, async ({ page, context }) => {
        await page.setViewportSize({ width: size.width, height: size.height });
        await context.addCookies([
          { name: THEME_COOKIE, value: theme, url: e2eEnv.E2E_BASE_URL },
        ]);

        if (needsAuth) {
          await signIn(page);
        }

        await page.goto(route!);
        await capture(page, `${theme}-${size.name}`);

        if (extraState === 'submit-empty') {
          await page.locator('form button[type="submit"]').first().click();
          await capture(page, `${theme}-${size.name}-submit-empty`);
        }
      });
    }
  }
});
