import type { PaymentCard } from "@api/models/financial.model";

/** Testowy numer karty (Visa test number) – aplikacja nie łączy się z prawdziwą bramką. */
export const TEST_CARD: PaymentCard = {
  cardNumber: "4111111111111111",
  cvv: "123",
};
