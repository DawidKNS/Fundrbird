/**
 * Formats amounts the same way the Rolnopol frontend does (Polish number format):
 *   12345.67 → "12 345,67", 250 → "250,00".
 *
 * We use Intl instead of hard-coded strings because pl-PL has non-obvious rules
 * (a non-breaking space as thousands separator, no separator for 4-digit numbers).
 * The browser locale is set to pl-PL (playwright.config.ts), so the output matches.
 */
const plNumber = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an amount in Polish format with two decimal places.
 *
 * @param amount Amount, e.g. 12345.67.
 * @returns Text, e.g. "12 345,67".
 */
export const formatAmount = (amount: number): string => plNumber.format(amount);

/**
 * Formats an amount with the application currency (ROL).
 *
 * @param amount Amount, e.g. 250.
 * @returns Text, e.g. "250,00 ROL".
 */
export const formatRol = (amount: number): string => `${formatAmount(amount)} ROL`;
