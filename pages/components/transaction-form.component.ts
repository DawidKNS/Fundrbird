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
  /** Nagłówek zwijanej sekcji (role="button", aria-expanded). */
  toggleSection: Locator;
  submit: Locator;
}

/**
 * Formularz "Add New Transaction" na stronie finansów.
 *
 * Strona nie ma data-testid ani powiązanych etykiet (label[for]) dla tych pól,
 * dlatego lokatory opierają się na stabilnych id elementów (kontrolowanych przez
 * deweloperów, niezależnych od wyglądu i tekstów), a tam, gdzie się da – na rolach.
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
      submit: this.form.locator("#submit-transaction"),
    };
  }

  async addTransaction(transaction: NewTransaction): Promise<void> {
    await test.step(`UI: dodaj transakcję ${transaction.type} ${transaction.amount} ROL`, async () => {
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
    // Typ wybiera się kafelkiem (div[data-type]), a nie natywnym polem formularza.
    await this.form.locator(`.type-option[data-type="${type}"]`).click();
  }
}
