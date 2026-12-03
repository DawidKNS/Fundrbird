/**
 * Financial module messages – API and the /financial.html page.
 * Import: import { FinancialMessage } from "@dataMessage/financial-messages";
 */
export const FinancialMessage = {
  transactionAdded: "Transaction added successfully",
  insufficientFunds: "Insufficient funds: overdraft is not allowed",
  missingCardDetails: "Missing required fields: cardNumber, cvv",
  noTransactions: "No transactions found",
  transactionsLoadFailed: (reason: string) => `Failed to load transactions: ${reason}`,
} as const;
