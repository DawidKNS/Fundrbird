import { test as base } from "@playwright/test";
import { AppTestConfig } from "@config/app-test-config";

export interface TestOptions {
  appConfig: AppTestConfig;
}

/**
 * Opcja `appConfig` – rozwiązana konfiguracja środowiska (config/app-test-config.ts).
 * Dostępna w testach i fixture'ach: async ({ appConfig }) => ...
 * Jako opcja może być nadpisana per projekt w playwright.config.ts → use.
 */
export const test = base.extend<TestOptions>({
  appConfig: [AppTestConfig, { option: true }],
});
