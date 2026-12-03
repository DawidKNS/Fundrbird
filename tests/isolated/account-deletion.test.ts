import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { createUser } from "@dataFactory/user-factory";
import { createIncome } from "@dataFactory/transaction-factory";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";

/**
 * Test destrukcyjny (usuwa konto) – biegnie w projekcie "isolated", PO wszystkich
 * pozostałych testach (playwright.config.ts → dependencies). Gdyby biegł równolegle,
 * użytkownik zarejestrowany przez inny test mógłby przejąć dane usuniętego konta.
 */
test.describe("Usunięcie konta – izolacja danych między użytkownikami", () => {
  test(
    "nowy użytkownik nie przejmuje danych finansowych usuniętego konta",
    {
      tag: tagSet(TAGS.API, TAGS.CRITICAL, TAGS.KNOWN_BUG),
      annotation: {
        type: "known-bug",
        description:
          "Nowe konto dostaje id = max(id) + 1, a usunięcie konta nie usuwa jego danych " +
          "finansowych. Po usunięciu ostatnio zarejestrowanego użytkownika kolejny dostaje " +
          "jego id i widzi cudze saldo oraz historię transakcji (wyciek danych).",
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
