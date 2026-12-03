import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { FinancialMessage } from "@dataMessage/financial-page";
import { createExpense, createIncome } from "@dataFactory/transaction-factory";

test.describe("Finanse gospodarstwa", () => {
  test(
    "rolnik rejestruje przychód – saldo, podsumowanie i historia są aktualizowane",
    { tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.CRITICAL) },
    async ({ authenticatedUser, financialPage, financialApi }) => {
      const income = createIncome({ amount: 2450.5 });

      await financialPage.navigateTo();
      await financialPage.expectHistoryMessage(FinancialMessage.noTransactions);

      await financialPage.transactionForm.addTransaction(income);

      await financialPage.notifications.expectSuccess(FinancialMessage.transactionAdded);
      await financialPage.expectSummary({
        balance: 2450.5,
        totalIncome: 2450.5,
        totalExpenses: 0,
        transactionCount: 1,
      });
      await financialPage.expectTransactionInHistory({ ...income, balanceAfter: 2450.5 });

      // UI pokazuje to, co faktycznie zapisał backend.
      const account = await financialApi.fetchAccount(authenticatedUser.token);
      expect(account.balance).toBe(2450.5);
    },
  );

  test(
    "historia pokazuje operacje przygotowane przez API wraz z saldem po każdej z nich",
    { tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.REGRESSION) },
    async ({ authenticatedUser: { token }, financialPage, financialApi }) => {
      // Arrange przez API – szybko i bez zależności od formularza testowanego wyżej.
      const income = await financialApi.createTransaction(token, createIncome({ amount: 1000 }));
      const expense = await financialApi.createTransaction(token, createExpense({ amount: 250 }));

      await financialPage.navigateTo();

      await financialPage.expectSummary({
        balance: 750,
        totalIncome: 1000,
        totalExpenses: 250,
        transactionCount: 2,
      });
      await financialPage.expectTransactionCountInHistory(2);
      await financialPage.expectTransactionInHistory(income);
      await financialPage.expectTransactionInHistory(expense);
    },
  );
});
