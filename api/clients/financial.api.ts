import { test, type APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";
import type {
  Account,
  FinancialStatistics,
  NewTransaction,
  Transaction,
} from "@api/models/financial.model";

/** Konto finansowe użytkownika – /financial/*. */
export class FinancialApi {
  constructor(private readonly client: ApiClient) {}

  getAccount(token: string): Promise<APIResponse> {
    return this.client.get("financial/account", { token });
  }

  getStatistics(token: string): Promise<APIResponse> {
    return this.client.get("financial/stats", { token });
  }

  getTransactions(
    token: string,
    params: { limit?: number; offset?: number } = {},
  ): Promise<APIResponse> {
    return this.client.get("financial/transactions", { token, params });
  }

  addTransaction(token: string, transaction: NewTransaction): Promise<APIResponse> {
    return this.client.post("financial/transactions", transaction, { token });
  }

  async fetchAccount(token: string): Promise<Account> {
    return test.step("API: pobierz konto finansowe", async () => {
      const data = await expectSuccess<{ account: Account }>(await this.getAccount(token), 200);
      return data.account;
    });
  }

  async fetchStatistics(token: string): Promise<FinancialStatistics> {
    return test.step("API: pobierz statystyki finansowe", async () => {
      const data = await expectSuccess<{ statistics: FinancialStatistics }>(
        await this.getStatistics(token),
        200,
      );
      return data.statistics;
    });
  }

  async createTransaction(token: string, transaction: NewTransaction): Promise<Transaction> {
    return test.step(`API: dodaj transakcję ${transaction.type} ${transaction.amount}`, async () => {
      const data = await expectSuccess<{ transaction: Transaction }>(
        await this.addTransaction(token, transaction),
        201,
      );
      return data.transaction;
    });
  }
}
