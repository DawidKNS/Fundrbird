import { test } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { createUser } from "@dataFactory/user-factory";

test.describe("Rejestracja", () => {
  test(
    "nowy użytkownik zakłada konto, loguje się i widzi swój profil",
    {
      tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.SMOKE, TAGS.CRITICAL),
      annotation: {
        type: "known-bug",
        description:
          "WebKit/Safari po HTTP: frontend ustawia ciasteczka sesji z atrybutem 'secure=false', " +
          "który przeglądarka traktuje jak 'Secure' – WebKit je odrzuca i logowanie przez " +
          "formularz kończy się błędem 'Authentication failed to set properly'.",
      },
    },
    async ({ registerPage, loginPage, profilePage, browserName }) => {
      test.fail(browserName === "webkit", "Znany błąd: ciasteczka 'Secure' po HTTP w WebKit");
      const user = createUser();

      await registerPage.navigateTo();
      await registerPage.register(user);

      await loginPage.expectToBeOpened();
      await loginPage.login(user);

      await profilePage.expectToBeOpened();
      await profilePage.expectUserDetails(user);
    },
  );
});
