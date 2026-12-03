import { test, type Locator, type Page } from "@playwright/test";
import type { NewTransaction } from "@api/models/financial.model";

interface Elements {
  amountInput: Locator;
  categorySelect: Locator;
  cardNumberInput: Locator;
  cvvInput: Locator;
  descriptionInput: Locator;
}

interface Buttons {
  /** Header of the collapsible section (role="button", aria-expanded). */
  toggleSection: Locator;
  submit: Locator;
}

const TYPE_LABELS: Record<NewTransaction["type"], string> = {
  income: "Income",
  expense: "Expense",
};

/**
 * "Add New Transaction" form on the financial page.
 *
 * Buttons are located by role + accessible name. The input fields have no data-testid
 * and their labels are not associated with them (no label[for]), so getByLabel cannot
 * work – the fields are located by their stable ids (owned by developers, independent
 * of styling and copy), scoped to the form.
 */
export class TransactionFormComponent {
  readonly elements: Elements;
  readonly buttons: Buttons;
  private readonly form: Locator;

  constructor(page: Page) {
    this.form = page.locator("#transaction-form");
    this.elements = {
      amountInput: this.form.locator("#transaction-amount"),
      categorySelect: this.form.locator("#transaction-category"),
      cardNumberInput: this.form.locator("#transaction-card-number"),
      cvvInput: this.form.locator("#transaction-cvv"),
      descriptionInput: this.form.locator("#transaction-description"),
    };
    this.buttons = {
      toggleSection: page.getByRole("button", { name: /Add New Transaction/ }),
      submit: this.form.getByRole("button", { name: "Add Transaction" }),
    };
  }

  /**
   * Fills in and submits the transaction form. Expands the collapsed form section itself.
   * Card fields are filled only when the transaction contains them (income).
   *
   * @param transaction Transaction data (e.g. from `createIncome()`).
   */
  async addTransaction(transaction: NewTransaction): Promise<void> {
    await test.step(`UI: add ${transaction.type} transaction ${transaction.amount} ROL`, async () => {
      await this.expand();
      await this.selectType(transaction.type);
      await this.elements.amountInput.fill(String(transaction.amount));
      await this.elements.categorySelect.selectOption(transaction.category);
      if (transaction.cardNumber) await this.elements.cardNumberInput.fill(transaction.cardNumber);
      if (transaction.cvv) await this.elements.cvvInput.fill(transaction.cvv);
      await this.elements.descriptionInput.fill(transaction.description);
      await this.buttons.submit.click();
    });
  }

  private async expand(): Promise<void> {
    if ((await this.buttons.toggleSection.getAttribute("aria-expanded")) !== "true") {
      await this.buttons.toggleSection.click();
    }
  }

  private async selectType(type: NewTransaction["type"]): Promise<void> {
    // The type is chosen with a tile (a plain div, no role) – located by its visible title.
    await this.form.getByText(TYPE_LABELS[type], { exact: true }).click();
  }
}
