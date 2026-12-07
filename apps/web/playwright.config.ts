import { e2eEnv } from '@/tests/e2e/env';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './src/app',
  testMatch: '*.e2e-spec.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL: e2eEnv.E2E_BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Device projects, chosen per test by tag (mobile-first app):
  // - no tag: desktop only
  // - @mobile: mobile only
  // - @any: both
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'] },
      grepInvert: /@mobile/,
    },
    {
      // 390 x 844 = the mobile width of the Claude Design canvas.
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
      grep: /@mobile|@any/,
    },
  ],

  webServer: [
    {
      command: 'pnpm --filter @financy/api dev',
      url: `${e2eEnv.NEXT_PUBLIC_API_URL}/health/ready`,
      timeout: 180_000,
      reuseExistingServer: false,
    },
    {
      command: 'pnpm dev --port 3001',
      url: e2eEnv.E2E_BASE_URL,
      wait: {
        stdout: /Ready in/,
      },
      timeout: 180 * 1000,
      reuseExistingServer: false,
    },
  ],
});
