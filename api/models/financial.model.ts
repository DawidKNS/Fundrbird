export type TransactionType = "income" | "expense";

export type TransactionCategory =
  "general" | "equipment" | "livestock" | "crops" | "maintenance" | "transfer" | "system";

/** Card details – required by the API for income transactions. */
export interface PaymentCard {
  cardNumber: string;
  cvv: string;
}

export interface NewTransaction extends Partial<PaymentCard> {
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
}

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  description: string;
  referenceId: string | null;
  timestamp: string;
  balanceBefore: number;
  balanceAfter: number;
}

export interface Account {
  id: number;
  userId: number;
  balance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  transactions: Transaction[];
}

export interface FinancialStatistics {
  currentBalance: number;
  totalIncome: number;
  totalExpenses: number;
  totalTransferred: number;
  transactionCount: number;
  categories: Partial<Record<TransactionCategory, { count: number; total: number }>>;
  monthlyStats: Record<string, { income: number; expenses: number; count: number }>;
}

export interface TransactionsPage {
  transactions: Transaction[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}
