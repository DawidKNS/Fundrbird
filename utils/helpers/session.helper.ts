import type { BrowserContext } from "@playwright/test";

interface SessionCookieData {
  token: string;
  userId: number;
  displayedName: string;
}

/**
 * Signs a browser context in without going through the login form –
 * sets the same cookies the frontend sets after a successful login.
 *
 * The login form is tested separately (tests/ui/login.test.ts); in other UI tests
 * logging in via the API saves time and removes an unnecessary dependency.
 *
 * @param context Browser context to sign in.
 * @param baseURL Application URL the cookies belong to.
 * @param session Session token and the user data shown in the header.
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
