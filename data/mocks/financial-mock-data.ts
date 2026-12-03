import type {
  Account,
  FinancialStatistics,
  Transaction,
  TransactionsPage,
} from "@api/models/financial.model";

/**
 * Buildery odpowiedzi API finansów dla testów na mockach.
 * Typy z api/models pilnują, by mocki nie rozjechały się z kontraktem API:
 * zmiana modelu = błąd kompilacji w mockach.
 */
const NOW = "2026-03-15T10:30:00.000Z";

export const buildAccount = (overrides: Partial<Account> = {}): Account => ({
  id: 1,
  userId: 1,
  balance: 0,
  currency: "ROL",
  createdAt: NOW,
  updatedAt: NOW,
  transactions: [],
  ...overrides,
});

export const buildStatistics = (
  overrides: Partial<FinancialStatistics> = {},
): FinancialStatistics => ({
  currentBalance: 0,
  totalIncome: 0,
  totalExpenses: 0,
  totalTransferred: 0,
  transactionCount: 0,
  categories: {},
  monthlyStats: {},
  ...overrides,
});

let nextId = 1;

export const buildTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
  id: nextId++,
  type: "income",
  amount: 100,
  category: "general",
  description: "Transakcja testowa",
  referenceId: null,
  timestamp: NOW,
  balanceBefore: 0,
  balanceAfter: 100,
  ...overrides,
});

export const buildTransactionsPage = (transactions: Transaction[]): TransactionsPage => ({
  transactions,
  total: transactions.length,
  limit: 20,
  offset: 0,
  hasMore: false,
});
