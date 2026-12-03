import { test, type Locator, type Page } from "@playwright/test";

interface Links {
  login: Locator;
  register: Locator;
}

interface Buttons {
  /** Hamburger – visible only on narrow screens. */
  mobileMenuToggle: Locator;
  logout: Locator;
}

/**
 * Application header with navigation (injected dynamically on every page).
 * Guests see "Login" / "Register" links, logged-in users see a "Logout" button.
 *
 * We log out from the header, not with the button in the profile card: on the
 * profile page two buttons share id="logout-btn" and the scripts bind handlers with
 * getElementById – the profile button is sometimes dead (see the found bugs section in README).
 */
export class HeaderComponent {
  readonly links: Links;
  readonly buttons: Buttons;

  constructor(page: Page) {
    // "logout-btn" is duplicated on the profile page (the profile card has the same testid),
    // so it is scoped to the header mount point. Not every page gives the mount point
    // a data-testid, but all of them share this id.
    const header = page.locator("#header-component");
    this.links = {
      login: page.getByTestId("nav-login"),
      register: page.getByTestId("nav-register"),
    };
    this.buttons = {
      mobileMenuToggle: page.getByTestId("mobile-menu-toggle"),
      logout: header.getByTestId("logout-btn"),
    };
  }

  /** Opens the login page with the "Login" link in the header. */
  async goToLogin(): Promise<void> {
    await test.step("Go to login from the header", async () => {
      await this.clickInMenu(this.links.login);
    });
  }

  /** Opens the registration page with the "Register" link in the header. */
  async goToRegistration(): Promise<void> {
    await test.step("Go to registration from the header", async () => {
      await this.clickInMenu(this.links.register);
    });
  }

  /** Logs out with the "Logout" button in the header. */
  async logout(): Promise<void> {
    await test.step("Log out from the header", async () => {
      await this.clickInMenu(this.buttons.logout);
    });
  }

  /**
   * Clicks a menu item; on a narrow screen opens the hamburger menu first.
   * The header is injected by a script, so we first WAIT until either the item or the
   * hamburger is visible – a one-off isVisible() check could run before the header renders.
   *
   * @param item Link or button in the menu.
   */
  private async clickInMenu(item: Locator): Promise<void> {
    // filter({ visible: true }) – on desktop the hamburger exists in the DOM but stays hidden.
    await item.or(this.buttons.mobileMenuToggle).filter({ visible: true }).first().waitFor();
    if (await this.buttons.mobileMenuToggle.isVisible()) {
      await this.buttons.mobileMenuToggle.click();
    }
    await item.click();
  }
}
