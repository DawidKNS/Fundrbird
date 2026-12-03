import { defineConfig, devices, type ReporterDescription } from "@playwright/test";
import "./config/env";
import { AppTestConfig } from "./config/app-test-config";
import type { TestOptions } from "./utils/lib/fixtures/options.fixture";

const { baseURL, isCI } = AppTestConfig;

/** Browser tests: E2E against the real backend + frontend integration on mocks. */
const BROWSER_TESTS = ["ui/**/*.test.ts", "ui-mocked/**/*.test.ts"];

const allureReporter: ReporterDescription = [
  "allure-playwright",
  {
    resultsDir: "allure-results",
    detail: true,
    suiteTitle: true,
    environmentInfo: {
      Environment: AppTestConfig.name,
      "Base URL": baseURL,
      Node: process.version,
    },
  },
];

export default defineConfig<TestOptions>({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  globalSetup: "./utils/global-setup.ts",

  // CI: the "blob" report of each shard is merged into a single HTML report (see .github/workflows).
  reporter: isCI
    ? [["github"], ["blob"], allureReporter]
    : [["list"], ["html", { open: "never" }], allureReporter],

  use: {
    baseURL,
    // The frontend formats numbers and dates by browser locale – set it explicitly.
    locale: "pl-PL",
    timezoneId: "Europe/Warsaw",
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  // Locally Playwright starts the application itself (or reuses a running one).
  webServer: AppTestConfig.startLocalApp
    ? {
        command: "node scripts/start-app.mjs --log-file",
        url: `${AppTestConfig.apiBaseURL}/healthcheck`,
        reuseExistingServer: !isCI,
        timeout: 120_000,
        stdout: "ignore",
        stderr: "pipe",
      }
    : undefined,

  // "isolated" is the teardown of all projects: destructive tests (e.g. account deletion)
  // start only after the others finish, so they cannot corrupt data of tests running
  // in parallel. Unlike dependencies, teardown does not disable CLI filters
  // (--grep, --project) for the main projects.
  projects: [
    { name: "api", testMatch: "api/**/*.test.ts", teardown: "isolated" },
    {
      name: "chromium",
      testMatch: BROWSER_TESTS,
      teardown: "isolated",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "webkit",
      testMatch: BROWSER_TESTS,
      teardown: "isolated",
      use: { ...devices["Desktop Safari"] },
    },
    { name: "isolated", testMatch: "isolated/**/*.test.ts" },
  ],
});
