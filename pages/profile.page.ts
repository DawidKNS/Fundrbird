import { expect, type Locator, type Page } from "@playwright/test";
import { BasePage } from "@pages/base.page";
import type { NewUser } from "@api/models/user.model";

interface Elements {
  displayedName: Locator;
  email: Locator;
}

/** ProfilePage – /profile.html, the landing page after login. */
export class ProfilePage extends BasePage {
  readonly path = "/profile.html";
  readonly elements: Elements;

  constructor(page: Page) {
    super(page);
    this.elements = {
      displayedName: page.getByTestId("displayed-name"),
      email: page.getByTestId("email-value"),
    };
  }

  /**
   * Asserts that the profile shows the given user's name and email.
   *
   * @param user Expected user data.
   */
  async expectUserDetails(user: Pick<NewUser, "email" | "displayedName">): Promise<void> {
    await expect(this.elements.displayedName).toHaveText(user.displayedName);
    await expect(this.elements.email).toHaveText(user.email);
  }
}
