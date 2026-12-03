import { test, type APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";
import type {
  Account,
  FinancialStatistics,
  NewTransaction,
  Transaction,
} from "@api/models/financial.model";

/**
 * User's financial account – /financial/*.
 *
 * get/add methods return the raw response (for testing the API itself),
 * fetch/create methods assert success and return the data.
 */
export class FinancialApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * Gets the financial account (GET /financial/account).
   *
   * @param token Session token of the account owner.
   * @returns Raw response.
   */
  getAccount(token: string): Promise<APIResponse> {
    return this.client.get("financial/account", { token });
  }

  /**
   * Gets account statistics (GET /financial/stats).
   *
   * @param token Session token of the account owner.
   * @returns Raw response.
   */
  getStatistics(token: string): Promise<APIResponse> {
    return this.client.get("financial/stats", { token });
  }

  /**
   * Gets a page of transaction history (GET /financial/transactions).
   *
   * @param token Session token of the account owner.
   * @param params Pagination: number of results and offset.
   * @returns Raw response.
   */
  getTransactions(
    token: string,
    params: { limit?: number; offset?: number } = {},
  ): Promise<APIResponse> {
    return this.client.get("financial/transactions", { token, params });
  }

  /**
   * Adds a transaction (POST /financial/transactions). Does not check the result.
   *
   * @param token Session token of the account owner.
   * @param transaction Transaction data; income requires card details.
   * @returns Raw response – 201 on success, 400 when a rule is broken (e.g. insufficient funds).
   */
  addTransaction(token: string, transaction: NewTransaction): Promise<APIResponse> {
    return this.client.post("financial/transactions", transaction, { token });
  }

  /**
   * Gets the account and asserts a valid response (200).
   *
   * @param token Session token of the account owner.
   * @returns Account with balance and transaction list.
   */
  async fetchAccount(token: string): Promise<Account> {
    return test.step("API: get financial account", async () => {
      const data = await expectSuccess<{ account: Account }>(await this.getAccount(token), 200);
      return data.account;
    });
  }

  /**
   * Gets statistics and asserts a valid response (200).
   *
   * @param token Session token of the account owner.
   * @returns Income and expense totals and the transaction count.
   */
  async fetchStatistics(token: string): Promise<FinancialStatistics> {
    return test.step("API: get financial statistics", async () => {
      const data = await expectSuccess<{ statistics: FinancialStatistics }>(
        await this.getStatistics(token),
        200,
      );
      return data.statistics;
    });
  }

  /**
   * Adds a transaction and asserts success (201). Used to prepare data.
   *
   * @param token Session token of the account owner.
   * @param transaction Transaction data.
   * @returns Saved transaction with balance before and after the operation.
   */
  async createTransaction(token: string, transaction: NewTransaction): Promise<Transaction> {
    return test.step(`API: add ${transaction.type} transaction ${transaction.amount}`, async () => {
      const data = await expectSuccess<{ transaction: Transaction }>(
        await this.addTransaction(token, transaction),
        201,
      );
      return data.transaction;
    });
  }
}
