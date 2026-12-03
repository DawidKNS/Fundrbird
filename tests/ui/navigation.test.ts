import { test } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";

/**
 * Navigation through links, the way a user clicks through the app.
 * Other tests open their page directly (page.goto) to stay isolated and fast –
 * this test is the one place that verifies the links between pages.
 */
test.describe("Navigation", () => {
  test(
    "guest moves between home, login and registration pages using links",
    { tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.SMOKE) },
    async ({ homePage, loginPage, registerPage }) => {
      await homePage.navigateTo();

      await homePage.header.goToLogin();
      await loginPage.expectToBeOpened();

      await loginPage.goToRegistration();
      await registerPage.expectToBeOpened();

      await registerPage.goToLogin();
      await loginPage.expectToBeOpened();

      await loginPage.goToHome();
      await homePage.expectToBeOpened();

      await homePage.header.goToRegistration();
      await registerPage.expectToBeOpened();
    },
  );
});
