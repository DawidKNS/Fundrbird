import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { FinancialMessage } from "@dataMessage/financial-messages";
import { buildAccount, buildStatistics, buildTransaction } from "@dataMock/financial-mock-data";
import { FINANCIAL_ENDPOINTS } from "@utils/mocks/financial-api.mock";

/**
 * Frontend–API integration on mocks: we check how the financial page presents data
 * and edge cases that are hard (or slow) to trigger on the real backend –
 * large amounts, a loss, an API failure, an empty history.
 */
test.describe("Financial dashboard – frontend on a mocked API", () => {
  test.beforeEach(async ({ mockedUser, financialApiMock }) => {
    await financialApiMock.withAccount(buildAccount({ userId: mockedUser.id }));
    await financialApiMock.withStatistics(buildStatistics());
    await financialApiMock.withTransactions([]);
  });

  test(
    "shows API data in Polish amount format and requests the first history page",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.SMOKE) },
    async ({ financialPage, financialApiMock }) => {
      const income = buildTransaction({
        type: "income",
        amount: 20000,
        category: "crops",
        description: "Rapeseed sale",
        balanceAfter: 20000,
      });
      const expense = buildTransaction({
        type: "expense",
        amount: 7654.33,
        category: "equipment",
        description: "Combine harvester service",
        balanceAfter: 12345.67,
      });
      await financialApiMock.withAccount(buildAccount({ balance: 12345.67 }));
      await financialApiMock.withStatistics(
        buildStatistics({ totalIncome: 20000, totalExpenses: 7654.33, transactionCount: 2 }),
      );
      await financialApiMock.withTransactions([income, expense]);

      await financialPage.navigateTo();

      await financialPage.expectSummary({
        balance: 12345.67,
        totalIncome: 20000,
        totalExpenses: 7654.33,
        transactionCount: 2,
      });
      await financialPage.expectNetIncomeNotMarkedAsLoss();
      await financialPage.expectTransactionInHistory(income);
      await financialPage.expectTransactionInHistory(expense);

      const requests = financialApiMock.requestsTo(FINANCIAL_ENDPOINTS.transactions);
      expect(requests).toHaveLength(1);
      const params = new URL(requests[0].url()).searchParams;
      expect(params.get("limit")).toBe("20");
      expect(params.get("offset")).toBe("0");
    },
  );

  test(
    "negative net result is marked as a loss",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.REGRESSION) },
    async ({ financialPage, financialApiMock }) => {
      await financialApiMock.withStatistics(
        buildStatistics({ totalIncome: 100, totalExpenses: 300, transactionCount: 2 }),
      );

      await financialPage.navigateTo();

      await expect(financialPage.elements.netIncome).toHaveText("-200,00");
      await financialPage.expectNetIncomeMarkedAsLoss();
    },
  );

  test(
    "history API failure shows an error message instead of the table",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.REGRESSION) },
    async ({ financialPage, financialApiMock }) => {
      await financialApiMock.withTransactionsFailure(500, "Database unavailable");

      await financialPage.navigateTo();

      await financialPage.expectHistoryMessage(
        FinancialMessage.transactionsLoadFailed("Database unavailable"),
      );
    },
  );

  test(
    "new account without operations shows an empty history and a zero balance",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.REGRESSION) },
    async ({ financialPage }) => {
      await financialPage.navigateTo();

      await financialPage.expectSummary({
        balance: 0,
        totalIncome: 0,
        totalExpenses: 0,
        transactionCount: 0,
      });
      await financialPage.expectHistoryMessage(FinancialMessage.noTransactions);
    },
  );
});
