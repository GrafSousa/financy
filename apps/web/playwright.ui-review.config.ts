// Playwright config for the ui-reviewer capture (not part of the e2e suite or CI).
// Run with: pnpm --filter @financy/web ui:capture (see src/tests/ui-review/README.md).
import { defineConfig } from '@playwright/test';

import baseConfig from './playwright.config';

export default defineConfig({
  ...baseConfig,
  testDir: './src/tests/ui-review',
  testMatch: '*.ui-spec.ts',
  retries: 0,
  reporter: 'list',
  use: {
    ...baseConfig.use,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
});
