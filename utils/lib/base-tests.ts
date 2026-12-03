import { mergeTests } from "@playwright/test";
import { test as pageObjectsTest } from "@lib/fixtures/page-objects.fixture";
import { test as testDataTest } from "@lib/fixtures/test-data.fixture";
import { test as mocksTest } from "@lib/fixtures/mocks.fixture";

/**
 * Jedyny punkt importu w testach:
 *   import { test, expect } from "@lib/base-tests";
 *
 * Hierarchia fixture'ów:
 *   options (appConfig) → api (klienci API) → test-data (użytkownicy, sprzątanie)
 *   options (appConfig) → mocks (mocki API)
 *   page-objects (strony)
 *
 * Nowa grupa fixture'ów = nowy plik w utils/lib/fixtures + wpis w mergeTests.
 */
export const test = mergeTests(pageObjectsTest, testDataTest, mocksTest);
export { expect } from "@playwright/test";
