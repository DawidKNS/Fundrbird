import { test as base } from "@playwright/test";
import { AppTestConfig } from "@config/app-test-config";

export interface TestOptions {
  appConfig: AppTestConfig;
}

/**
 * The `appConfig` option – resolved environment configuration (config/app-test-config.ts).
 * Available in tests and fixtures: async ({ appConfig }) => ...
 * As an option it can be overridden per project in playwright.config.ts → use.
 */
export const test = base.extend<TestOptions>({
  appConfig: [AppTestConfig, { option: true }],
});
