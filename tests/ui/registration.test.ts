import { test } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { createUser } from "@dataFactory/user-factory";

test.describe("Registration", () => {
  test(
    "new user creates an account, logs in and sees their profile",
    {
      tag: tagSet(TAGS.UI, TAGS.E2E, TAGS.SMOKE, TAGS.CRITICAL),
      annotation: {
        type: "known-bug",
        description:
          "WebKit/Safari over HTTP: the frontend sets session cookies with a 'secure=false' " +
          "attribute, which the browser treats as 'Secure' – WebKit rejects them and logging in " +
          "through the form fails with 'Authentication failed to set properly'.",
      },
    },
    async ({ registerPage, loginPage, profilePage, browserName }) => {
      test.fail(browserName === "webkit", "Known bug: 'Secure' cookies over HTTP in WebKit");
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
