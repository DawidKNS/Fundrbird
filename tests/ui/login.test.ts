import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { AuthMessage } from "@dataMessage/login-page";

test.describe("Logowanie i sesja", () => {
  test(
    "błędne hasło: komunikat błędu i brak utworzonej sesji",
    { tag: tagSet(TAGS.UI, TAGS.REGRESSION) },
    async ({ loginPage, registeredUser, context }) => {
      await loginPage.navigateTo();

      await loginPage.login({ email: registeredUser.user.email, password: "Wrong-Pass1!" });

      await loginPage.notifications.expectError(AuthMessage.invalidCredentials);
      await loginPage.expectToBeOpened();
      const cookies = await context.cookies();
      expect(cookies.map((cookie) => cookie.name)).not.toContain("rolnopolToken");
    },
  );

  test(
    "wylogowanie kończy sesję – profil nie jest już dostępny",
    { tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.CRITICAL) },
    async ({ authenticatedUser, profilePage, loginPage }) => {
      await profilePage.navigateTo();
      await profilePage.expectUserDetails(authenticatedUser.user);

      await profilePage.header.logout();
      await profilePage.expectNotOpened();

      await profilePage.navigateTo();
      await loginPage.expectToBeOpened();
    },
  );
});
