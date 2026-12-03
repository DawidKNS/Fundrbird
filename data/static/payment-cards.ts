import type { PaymentCard } from "@api/models/financial.model";

/** Test card number (Visa test number) – the application does not call a real payment gateway. */
export const TEST_CARD: PaymentCard = {
  cardNumber: "4111111111111111",
  cvv: "123",
};
