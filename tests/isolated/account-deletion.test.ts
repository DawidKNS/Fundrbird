import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { createUser } from "@dataFactory/user-factory";
import { createIncome } from "@dataFactory/transaction-factory";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";

/**
 * Destructive test (deletes an account) – runs in the "isolated" project, AFTER all
 * other tests (playwright.config.ts → teardown). If it ran in parallel, a user
 * registered by another test could take over the deleted account's data.
 */
test.describe("Account deletion – data isolation between users", () => {
  test(
    "new user does not take over financial data of a deleted account",
    {
      tag: tagSet(TAGS.API, TAGS.CRITICAL, TAGS.KNOWN_BUG),
      annotation: {
        type: "known-bug",
        description:
          "A new account gets id = max(id) + 1 and deleting an account does not delete its " +
          "financial data. After the most recently registered user is deleted, the next user " +
          "gets the same id and sees someone else's balance and transaction history (data leak).",
      },
    },
    async ({ authApi, usersApi, financialApi }) => {
      test.fail();

      const previousUser = await authApi.registerUser(createUser());
      await financialApi.createTransaction(previousUser.token, createIncome({ amount: 999 }));
      await expectSuccess(await usersApi.deleteProfile(previousUser.token), 200);

      const nextUser = await authApi.registerUser(createUser());

      const account = await financialApi.fetchAccount(nextUser.token);
      expect(account.balance).toBe(0);
      expect(account.transactions).toHaveLength(0);
    },
  );
});
