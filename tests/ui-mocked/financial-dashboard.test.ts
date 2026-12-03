import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { FinancialMessage } from "@dataMessage/financial-page";
import { buildAccount, buildStatistics, buildTransaction } from "@dataMock/financial-mock-data";
import { FINANCIAL_ENDPOINTS } from "@utils/mocks/financial-api.mock";

/**
 * Integracja frontendu z API na mockach: sprawdzamy, jak strona finansów
 * prezentuje dane i stany brzegowe, których na prawdziwym backendzie nie da się
 * łatwo (lub szybko) wywołać – duże kwoty, strata, awaria API, pusta historia.
 */
test.describe("Panel finansów – frontend na zamockowanym API", () => {
  test.beforeEach(async ({ mockedUser, financialApiMock }) => {
    await financialApiMock.withAccount(buildAccount({ userId: mockedUser.id }));
    await financialApiMock.withStatistics(buildStatistics());
    await financialApiMock.withTransactions([]);
  });

  test(
    "prezentuje dane z API w polskim formacie kwot i pobiera pierwszą stronę historii",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.SMOKE) },
    async ({ financialPage, financialApiMock }) => {
      const income = buildTransaction({
        type: "income",
        amount: 20000,
        category: "crops",
        description: "Sprzedaż rzepaku",
        balanceAfter: 20000,
      });
      const expense = buildTransaction({
        type: "expense",
        amount: 7654.33,
        category: "equipment",
        description: "Serwis kombajnu",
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
      await financialPage.expectNetIncomeMarkedAsLoss(false);
      await financialPage.expectTransactionInHistory(income);
      await financialPage.expectTransactionInHistory(expense);

      const [request] = financialApiMock.requestsTo(FINANCIAL_ENDPOINTS.transactions);
      const params = new URL(request.url()).searchParams;
      expect(params.get("limit")).toBe("20");
      expect(params.get("offset")).toBe("0");
    },
  );

  test(
    "ujemny wynik netto jest oznaczony jako strata",
    { tag: tagSet(TAGS.UI, TAGS.MOCKED, TAGS.REGRESSION) },
    async ({ financialPage, financialApiMock }) => {
      await financialApiMock.withStatistics(
        buildStatistics({ totalIncome: 100, totalExpenses: 300, transactionCount: 2 }),
      );

      await financialPage.navigateTo();

      await expect(financialPage.elements.netIncome).toHaveText("-200,00");
      await financialPage.expectNetIncomeMarkedAsLoss(true);
    },
  );

  test(
    "awaria API historii pokazuje komunikat błędu zamiast tabeli",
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
    "nowe konto bez operacji pokazuje pusty stan historii i zerowe saldo",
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
