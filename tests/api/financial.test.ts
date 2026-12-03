import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { FinancialMessage } from "@dataMessage/financial-page";
import { createExpense, createIncome } from "@dataFactory/transaction-factory";
import { expectFailure } from "@utils/helpers/api-assertions.helper";

test.describe("Financial API – saldo i reguły transakcji", () => {
  test(
    "przychód zwiększa, a wydatek zmniejsza saldo; statystyki sumują operacje",
    { tag: tagSet(TAGS.API, TAGS.CRITICAL) },
    async ({ financialApi, registeredUser: { token } }) => {
      const income = createIncome({ amount: 1500 });
      const expense = createExpense({ amount: 320.45 });

      const incomeTx = await financialApi.createTransaction(token, income);
      expect(incomeTx).toMatchObject({ type: "income", balanceBefore: 0, balanceAfter: 1500 });

      const expenseTx = await financialApi.createTransaction(token, expense);
      expect(expenseTx).toMatchObject({
        type: "expense",
        balanceBefore: 1500,
        balanceAfter: 1179.55,
      });

      const account = await financialApi.fetchAccount(token);
      expect(account.balance).toBe(1179.55);

      const stats = await financialApi.fetchStatistics(token);
      expect(stats).toMatchObject({
        currentBalance: 1179.55,
        totalIncome: 1500,
        totalExpenses: 320.45,
        transactionCount: 2,
      });
      expect(stats.categories[income.category]).toEqual({ count: 1, total: 1500 });
      expect(stats.categories[expense.category]).toEqual({ count: 1, total: 320.45 });
    },
  );

  test(
    "wydatek większy niż saldo jest odrzucany, a saldo pozostaje bez zmian",
    { tag: tagSet(TAGS.API, TAGS.CRITICAL) },
    async ({ financialApi, registeredUser: { token } }) => {
      await financialApi.createTransaction(token, createIncome({ amount: 100 }));

      const response = await financialApi.addTransaction(token, createExpense({ amount: 100.01 }));

      await expectFailure(response, 400, FinancialMessage.insufficientFunds);
      const account = await financialApi.fetchAccount(token);
      expect(account.balance).toBe(100);
    },
  );

  test(
    "przychód bez danych karty jest odrzucany",
    { tag: tagSet(TAGS.API, TAGS.REGRESSION) },
    async ({ financialApi, registeredUser: { token } }) => {
      const incomeWithoutCard = createIncome({ cardNumber: undefined, cvv: undefined });

      const response = await financialApi.addTransaction(token, incomeWithoutCard);

      await expectFailure(response, 400, FinancialMessage.missingCardDetails);
      const account = await financialApi.fetchAccount(token);
      expect(account.transactions).toHaveLength(0);
    },
  );
});
