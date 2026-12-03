import type { Page } from "@playwright/test";
import type { Account, FinancialStatistics, Transaction } from "@api/models/financial.model";
import { buildTransactionsPage } from "@dataMock/financial-mock-data";
import { ApiMock } from "./api-mock";

export const FINANCIAL_ENDPOINTS = {
  account: "financial/account",
  statistics: "financial/stats",
  transactions: "financial/transactions",
} as const;

/** Mock API finansów – steruje danymi, które widzi strona /financial.html. */
export class FinancialApiMock extends ApiMock {
  constructor(page: Page, apiPath: string) {
    super(page, apiPath);
  }

  async withAccount(account: Account): Promise<void> {
    await this.respondWithSuccess(FINANCIAL_ENDPOINTS.account, { account });
  }

  async withStatistics(statistics: FinancialStatistics): Promise<void> {
    await this.respondWithSuccess(FINANCIAL_ENDPOINTS.statistics, { statistics });
  }

  async withTransactions(transactions: Transaction[]): Promise<void> {
    await this.respondWithSuccess(
      FINANCIAL_ENDPOINTS.transactions,
      buildTransactionsPage(transactions),
    );
  }

  async withTransactionsFailure(status: number, error: string): Promise<void> {
    await this.respondWithError(FINANCIAL_ENDPOINTS.transactions, status, error);
  }
}
