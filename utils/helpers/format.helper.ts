/**
 * Formatowanie kwot tak, jak robi to frontend Rolnopol (polski format liczb):
 *   12345.67 → "12 345,67", 250 → "250,00".
 *
 * Używamy Intl zamiast ręcznie wpisanych stringów, bo pl-PL ma nieoczywiste reguły
 * (twarda spacja jako separator tysięcy, brak separatora dla liczb 4-cyfrowych).
 * Przeglądarka ma ustawione locale pl-PL (playwright.config.ts), więc wynik jest spójny.
 */
const plNumber = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatAmount = (amount: number): string => plNumber.format(amount);

export const formatRol = (amount: number): string => `${formatAmount(amount)} ROL`;
