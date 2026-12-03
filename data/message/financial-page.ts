/**
 * Komunikaty modułu finansów – API i strona /financial.html.
 * Import: import { FinancialMessage } from "@dataMessage/financial-page";
 */
export const FinancialMessage = {
  transactionAdded: "Transaction added successfully",
  insufficientFunds: "Insufficient funds: overdraft is not allowed",
  missingCardDetails: "Missing required fields: cardNumber, cvv",
  noTransactions: "No transactions found",
  transactionsLoadFailed: (reason: string) => `Failed to load transactions: ${reason}`,
} as const;
