import type { UserSession } from "@api/models/user.model";
import { createUser } from "@dataFactory/user-factory";
import { signInWithCookies } from "@utils/helpers/session.helper";
import { test as base } from "./api.fixture";

/**
 * Test data management.
 *
 * Every test gets ITS OWN freshly registered user (via the API):
 * no shared state → tests are independent and run in parallel.
 *
 * Accounts are NOT deleted after a test – on purpose. The application assigns new users
 * id = max(id) + 1 and does not delete financial data together with the account, so deleting
 * an account makes the next user "inherit" its balance (known bug,
 * tests/isolated/account-deletion.test.ts). Cleanliness is ensured by restoring the database
 * to its base state at the start of the session (utils/global-setup.ts).
 */
type TestDataFixtures = {
  /** New user registered via the API (data + token). */
  registeredUser: UserSession;
  /** Like registeredUser, but the browser is already logged in with its session. */
  authenticatedUser: UserSession;
};

export const test = base.extend<TestDataFixtures>({
  registeredUser: async ({ authApi }, use) => {
    await use(await authApi.registerUser(createUser()));
  },

  authenticatedUser: async ({ registeredUser, context, appConfig }, use) => {
    await signInWithCookies(context, appConfig.baseURL, {
      token: registeredUser.token,
      userId: registeredUser.userId,
      displayedName: registeredUser.user.displayedName,
    });
    await use(registeredUser);
  },
});
