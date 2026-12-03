import path from "node:path";
import dotenv from "dotenv";

/**
 * Ładuje opcjonalny plik .env do process.env.
 * Importowany raz, na początku playwright.config.ts – wcześniej niż cokolwiek, co czyta zmienne.
 *
 * Plik .env NIE jest wymagany: wszystkie zmienne mają rozsądne wartości domyślne
 * (patrz config/app-test-config.ts), a .env służy tylko do nadpisania ich lokalnie.
 */
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

/** Odczyt zmiennej środowiskowej: pusty string traktujemy jak brak wartości. */
export const readEnv = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};
