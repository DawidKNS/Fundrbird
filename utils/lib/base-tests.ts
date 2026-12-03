import { mergeTests } from "@playwright/test";
import { test as pageObjectsTest } from "@lib/fixtures/page-objects.fixture";
import { test as testDataTest } from "@lib/fixtures/test-data.fixture";
import { test as mocksTest } from "@lib/fixtures/mocks.fixture";

/**
 * The only import point in tests:
 *   import { test, expect } from "@lib/base-tests";
 *
 * Fixture hierarchy:
 *   options (appConfig) → api (API clients) → test-data (users)
 *   options (appConfig) → mocks (API mocks)
 *   page-objects (pages)
 *
 * New fixture group = a new file in utils/lib/fixtures + an entry in mergeTests.
 */
export const test = mergeTests(pageObjectsTest, testDataTest, mocksTest);
export { expect } from "@playwright/test";
