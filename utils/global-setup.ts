import { rmSync } from "node:fs";
import path from "node:path";
import { AppTestConfig } from "@config/app-test-config";

/**
 * Runs once before all tests (after webServer has started):
 *  1. clears Allure results from the previous run,
 *  2. checks that the application responds – instead of dozens of unclear errors
 *     in tests we get one readable message,
 *  3. locally restores the application database to its base state – also when
 *     Playwright reused an already running instance (reuseExistingServer).
 *     On a shared environment (remote) we do NOT wipe other people's data.
 */
export default async function globalSetup(): Promise<void> {
  rmSync(path.resolve(__dirname, "../allure-results"), { recursive: true, force: true });

  const healthcheckURL = `${AppTestConfig.apiBaseURL}/healthcheck`;
  const response = await fetch(healthcheckURL).catch(() => undefined);

  if (!response?.ok) {
    throw new Error(
      `Rolnopol is not responding at ${healthcheckURL} (environment: ${AppTestConfig.name}).\n` +
        "Locally: run npm run app:install – tests start the app themselves (logs: logs/rolnopol.log).\n" +
        "Remote: set TEST_ENV=remote and BASE_URL to the address of a running instance.",
    );
  }

  if (AppTestConfig.name === "local") {
    const restore = await fetch(`${AppTestConfig.baseURL}/api/debug/database/restore-base`, {
      method: "POST",
    });
    if (!restore.ok) {
      throw new Error(`Failed to restore the application database: ${restore.status}`);
    }
  }
}
