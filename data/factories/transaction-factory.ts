import { faker } from "@faker-js/faker";
import type { NewTransaction } from "@api/models/financial.model";
import { TEST_CARD } from "@dataStatic/payment-cards";

/** Kwota w zakresie akceptowanym przez formularz UI (0,01 – 9 999 ROL). */
const amount = (min: number, max: number): number =>
  faker.number.float({ min, max, fractionDigits: 2 });

const description = (): string => faker.commerce.productName().slice(0, 100);

/** Przychód – API wymaga danych karty. */
export const createIncome = (overrides: Partial<NewTransaction> = {}): NewTransaction => ({
  type: "income",
  amount: amount(500, 5000),
  category: "crops",
  description: description(),
  ...TEST_CARD,
  ...overrides,
});

/** Wydatek – bez karty; nie może przekroczyć salda (brak debetu). */
export const createExpense = (overrides: Partial<NewTransaction> = {}): NewTransaction => ({
  type: "expense",
  amount: amount(10, 400),
  category: "equipment",
  description: description(),
  ...overrides,
});
