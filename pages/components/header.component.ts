import { test, type Locator, type Page } from "@playwright/test";

interface Buttons {
  /** Hamburger – visible only on narrow screens. */
  mobileMenuToggle: Locator;
  logout: Locator;
}

/**
 * Application navigation (injected dynamically on every page).
 *
 * We log out from the navigation, not with the button in the profile header: on the
 * profile page two buttons share id="logout-btn" and the scripts bind handlers with
 * getElementById – the profile button is sometimes dead (see the found bugs section in README).
 */
export class HeaderComponent {
  readonly buttons: Buttons;

  constructor(page: Page) {
    const navigation = page.getByRole("navigation");
    this.buttons = {
      mobileMenuToggle: page.getByTestId("mobile-menu-toggle"),
      logout: navigation.getByRole("button", { name: "Logout" }),
    };
  }

  /** Logs out from the navigation menu. On a narrow screen opens the menu (hamburger) first. */
  async logout(): Promise<void> {
    await test.step("Log out from the navigation menu", async () => {
      if (await this.buttons.mobileMenuToggle.isVisible()) {
        await this.buttons.mobileMenuToggle.click();
      }
      await this.buttons.logout.click();
    });
  }
}
