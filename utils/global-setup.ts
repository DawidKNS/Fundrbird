import { rmSync } from "node:fs";
import path from "node:path";
import { AppTestConfig } from "@config/app-test-config";

/**
 * Raz przed wszystkimi testami (po starcie webServer):
 *  1. czyści wyniki Allure z poprzedniego uruchomienia,
 *  2. sprawdza, czy aplikacja odpowiada – zamiast dziesiątek niejasnych błędów
 *     w testach dostajemy jeden czytelny komunikat,
 *  3. lokalnie przywraca bazę aplikacji do stanu bazowego – także wtedy, gdy
 *     Playwright użył już działającej instancji (reuseExistingServer).
 *     Na współdzielonym środowisku (remote) NIE czyścimy cudzych danych.
 */
export default async function globalSetup(): Promise<void> {
  rmSync(path.resolve(__dirname, "../allure-results"), { recursive: true, force: true });

  const healthcheckURL = `${AppTestConfig.apiBaseURL}/healthcheck`;
  const response = await fetch(healthcheckURL).catch(() => undefined);

  if (!response?.ok) {
    throw new Error(
      `Aplikacja Rolnopol nie odpowiada pod ${healthcheckURL} (środowisko: ${AppTestConfig.name}).\n` +
        "Lokalnie: npm run app:install, a testy same uruchomią aplikację (logi: logs/rolnopol.log).\n" +
        "Zdalnie: ustaw TEST_ENV=remote i BASE_URL na adres działającej instancji.",
    );
  }

  if (AppTestConfig.name === "local") {
    const restore = await fetch(`${AppTestConfig.baseURL}/api/debug/database/restore-base`, {
      method: "POST",
    });
    if (!restore.ok) {
      throw new Error(`Nie udało się przywrócić bazy aplikacji: ${restore.status}`);
    }
  }
}
