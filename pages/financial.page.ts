import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "@pages/base.page";
import { TransactionFormComponent } from "@pages/components/transaction-form.component";
import type { Transaction } from "@api/models/financial.model";
import { formatAmount, formatRol } from "@utils/helpers/format.helper";

interface Elements {
  balance: Locator;
  totalIncome: Locator;
  totalExpenses: Locator;
  transactionCount: Locator;
  netIncome: Locator;
  transactionsContainer: Locator;
  transactionRows: Locator;
}

export interface FinancialSummary {
  balance: number;
  totalIncome: number;
  totalExpenses: number;
  transactionCount: number;
}

const NEGATIVE_CLASS = /\bnegative\b/;

type HistoryEntry = Pick<
  Transaction,
  "type" | "category" | "description" | "amount" | "balanceAfter"
>;

/**
 * FinancialPage – /financial.html: balance, summary, form and transaction history.
 * Locators by id – the page has no data-testid (see TransactionFormComponent).
 */
export class FinancialPage extends BasePage {
  readonly path = "/financial.html";
  readonly elements: Elements;
  readonly transactionForm: TransactionFormComponent;

  constructor(page: Page) {
    super(page);
    const transactions = page.locator("#transactions-container");
    this.elements = {
      balance: page.locator("#current-balance"),
      totalIncome: page.locator("#total-income"),
      totalExpenses: page.locator("#total-expenses"),
      transactionCount: page.locator("#transaction-count"),
      netIncome: page.locator("#net-income"),
      transactionsContainer: transactions,
      transactionRows: transactions.locator("tbody").getByRole("row"),
    };
    this.transactionForm = new TransactionFormComponent(page);
  }

  /**
   * Asserts the balance and summary tiles (income, expenses, transaction count, net result).
   * Amounts are compared in Polish format, exactly as the page displays them.
   *
   * @param summary Expected numeric values; the net result is computed from income and expenses.
   */
  async expectSummary(summary: FinancialSummary): Promise<void> {
    await expect(this.elements.balance).toHaveText(formatRol(summary.balance));
    await expect(this.elements.totalIncome).toHaveText(formatAmount(summary.totalIncome));
    await expect(this.elements.totalExpenses).toHaveText(formatAmount(summary.totalExpenses));
    await expect(this.elements.transactionCount).toHaveText(String(summary.transactionCount));
    await expect(this.elements.netIncome).toHaveText(
      formatAmount(summary.totalIncome - summary.totalExpenses),
    );
  }

  /** Asserts that the net result is marked as a loss (CSS class `negative`). */
  async expectNetIncomeMarkedAsLoss(): Promise<void> {
    await expect(this.elements.netIncome).toHaveClass(NEGATIVE_CLASS);
  }

  /** Asserts that the net result is not marked as a loss. */
  async expectNetIncomeNotMarkedAsLoss(): Promise<void> {
    await expect(this.elements.netIncome).not.toHaveClass(NEGATIVE_CLASS);
  }

  /**
   * Asserts that the history contains exactly one row with the given transaction.
   * Columns: Date | Type | Category | Description | Amount (+/-) | Balance after.
   *
   * @param entry Expected transaction; the row is looked up by description.
   */
  async expectTransactionInHistory(entry: HistoryEntry): Promise<void> {
    const row = this.elements.transactionRows.filter({ hasText: entry.description });
    const sign = entry.type === "income" ? "+" : "-";

    await expect(row).toHaveCount(1);
    await expect(row.getByRole("cell")).toHaveText([
      /\d{1,2}\.\d{1,2}\.\d{4}/,
      new RegExp(`^\\s*${entry.type}\\s*$`, "i"),
      entry.category,
      entry.description,
      `${sign}${formatRol(entry.amount)}`,
      formatRol(entry.balanceAfter),
    ]);
  }

  /**
   * Asserts the number of rows in the transaction history.
   *
   * @param count Expected number of rows.
   */
  async expectTransactionCountInHistory(count: number): Promise<void> {
    await expect(this.elements.transactionRows).toHaveCount(count);
  }

  /**
   * Asserts that the history shows a message instead of a table (e.g. empty state or API error).
   *
   * @param message Expected message text.
   */
  async expectHistoryMessage(message: string): Promise<void> {
    await expect(this.elements.transactionsContainer).toHaveText(message);
    await expect(this.elements.transactionRows).toHaveCount(0);
  }
}
