// @ts-check
const { defineConfig, devices } = require('@playwright/test');

// API tests run against a local ServeRest started by Playwright itself,
// so they do not depend on (or load) the shared public instance.
const API_PORT = 3333;
const API_BASE_URL = process.env.API_BASE_URL || `http://localhost:${API_PORT}`;
const SAUCE_URL = 'https://www.saucedemo.com';

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: process.env.API_BASE_URL
    ? undefined
    : {
        command: `npx serverest --porta ${API_PORT} --nodoc`,
        url: `${API_BASE_URL}/produtos`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
  projects: [
    {
      name: 'e2e-chromium',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'], baseURL: SAUCE_URL },
    },
    {
      name: 'e2e-firefox',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Firefox'], baseURL: SAUCE_URL },
    },
    {
      name: 'e2e-webkit',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Safari'], baseURL: SAUCE_URL },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: API_BASE_URL },
    },
    {
      name: 'security',
      testDir: './tests/security',
      use: { baseURL: API_BASE_URL },
    },
  ],
});
