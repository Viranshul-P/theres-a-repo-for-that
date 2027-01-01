import { defineConfig, devices } from '@playwright/test';

const SITE = 'http://localhost:4173/theres-a-repo-for-that/';

// Clicks through the built site, as a visitor would. Run `npm run build` first.
export default defineConfig({
  testDir: 'e2e',
  // Not *.spec.ts or *.test.ts, so Vitest does not pick these up.
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: SITE },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: SITE, reuseExistingServer: !process.env.CI },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
});
