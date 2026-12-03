import type { BrowserContext } from "@playwright/test";

interface SessionCookieData {
  token: string;
  userId: number;
  displayedName: string;
}

/**
 * Loguje kontekst przeglądarki bez przechodzenia przez formularz logowania –
 * ustawia te same ciasteczka, które ustawia frontend po udanym logowaniu.
 *
 * Formularz logowania testujemy osobno (tests/ui/login.test.ts); w pozostałych
 * testach UI logowanie przez API skraca czas i usuwa niepotrzebną zależność.
 */
export async function signInWithCookies(
  context: BrowserContext,
  baseURL: string,
  session: SessionCookieData,
): Promise<void> {
  const cookie = (name: string, value: string) => ({ name, value, url: baseURL });

  await context.addCookies([
    cookie("rolnopolToken", session.token),
    cookie("rolnopolIsLogged", "true"),
    cookie("rolnopolUserId", String(session.userId)),
    cookie("rolnopolUserLabel", session.displayedName),
  ]);
}
