import type { Page } from "@playwright/test";
import type { Account, FinancialStatistics, Transaction } from "@api/models/financial.model";
import { buildTransactionsPage } from "@dataMock/financial-mock-data";
import { ApiMock } from "./api-mock";

/** Financial API endpoints handled by the mock (relative to the API prefix). */
export const FINANCIAL_ENDPOINTS = {
  account: "financial/account",
  statistics: "financial/stats",
  transactions: "financial/transactions",
} as const;

/**
 * Financial API mock – controls the data the /financial.html page sees.
 * Call the methods before opening the page; calling one again overrides the response.
 */
export class FinancialApiMock extends ApiMock {
  constructor(page: Page, apiPath: string) {
    super(page, apiPath);
  }

  /**
   * Sets the response of GET /financial/account.
   *
   * @param account Account with balance (e.g. from `buildAccount()`).
   */
  async withAccount(account: Account): Promise<void> {
    await this.respondWithSuccess(FINANCIAL_ENDPOINTS.account, { account });
  }

  /**
   * Sets the response of GET /financial/stats.
   *
   * @param statistics Account statistics (e.g. from `buildStatistics()`).
   */
  async withStatistics(statistics: FinancialStatistics): Promise<void> {
    await this.respondWithSuccess(FINANCIAL_ENDPOINTS.statistics, { statistics });
  }

  /**
   * Sets the response of GET /financial/transactions as a single page of results.
   *
   * @param transactions Transactions shown in the history (empty list = empty state).
   */
  async withTransactions(transactions: Transaction[]): Promise<void> {
    await this.respondWithSuccess(
      FINANCIAL_ENDPOINTS.transactions,
      buildTransactionsPage(transactions),
    );
  }

  /**
   * Simulates a failure of GET /financial/transactions.
   *
   * @param status HTTP error status, e.g. 500.
   * @param error Error message returned in the response.
   */
  async withTransactionsFailure(status: number, error: string): Promise<void> {
    await this.respondWithError(FINANCIAL_ENDPOINTS.transactions, status, error);
  }
}
