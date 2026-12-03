import { faker } from "@faker-js/faker";
import type { NewTransaction } from "@api/models/financial.model";
import { TEST_CARD } from "@dataStatic/payment-cards";

/** Amount within the range accepted by the UI form (0.01 – 9,999 ROL). */
const amount = (min: number, max: number): number =>
  faker.number.float({ min, max, fractionDigits: 2 });

const description = (): string => faker.commerce.productName().slice(0, 100);

/**
 * Creates an income transaction – the API requires card details for income.
 *
 * @param overrides Fields to set explicitly (e.g. a fixed amount).
 * @returns Income transaction data.
 */
export const createIncome = (overrides: Partial<NewTransaction> = {}): NewTransaction => ({
  type: "income",
  amount: amount(500, 5000),
  category: "crops",
  description: description(),
  ...TEST_CARD,
  ...overrides,
});

/**
 * Creates an expense transaction – no card; must not exceed the balance (no overdraft).
 *
 * @param overrides Fields to set explicitly (e.g. a fixed amount).
 * @returns Expense transaction data.
 */
export const createExpense = (overrides: Partial<NewTransaction> = {}): NewTransaction => ({
  type: "expense",
  amount: amount(10, 400),
  category: "equipment",
  description: description(),
  ...overrides,
});
