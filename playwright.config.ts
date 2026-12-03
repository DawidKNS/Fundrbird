import { defineConfig, devices, type ReporterDescription } from "@playwright/test";
import "./config/env";
import { AppTestConfig } from "./config/app-test-config";
import type { TestOptions } from "./utils/lib/fixtures/options.fixture";

const { baseURL, isCI } = AppTestConfig;

/** Testy przeglądarkowe: E2E na prawdziwym backendzie + integracja frontendu na mockach. */
const BROWSER_TESTS = ["ui/**/*.test.ts", "ui-mocked/**/*.test.ts"];

const allureReporter: ReporterDescription = [
  "allure-playwright",
  {
    resultsDir: "allure-results",
    detail: true,
    suiteTitle: true,
    environmentInfo: {
      Środowisko: AppTestConfig.name,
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

  // CI: raport "blob" z każdego sharda jest scalany w jeden raport HTML (patrz .github/workflows).
  reporter: isCI
    ? [["github"], ["blob"], allureReporter]
    : [["list"], ["html", { open: "never" }], allureReporter],

  use: {
    baseURL,
    // Frontend formatuje liczby i daty wg locale przeglądarki – ustalamy je jawnie.
    locale: "pl-PL",
    timezoneId: "Europe/Warsaw",
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  // Lokalnie Playwright sam uruchamia aplikację (lub używa już działającej).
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

  // "isolated" to teardown wszystkich projektów: testy destrukcyjne (np. usuwanie kont)
  // startują dopiero po zakończeniu pozostałych, żeby nie zaburzyć danych testów
  // biegnących równolegle. Teardown (w przeciwieństwie do dependencies) nie wyłącza
  // filtrów CLI (--grep, --project) dla głównych projektów.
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
