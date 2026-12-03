import { test, type Locator, type Page } from "@playwright/test";

interface Buttons {
  /** Hamburger – widoczny tylko na wąskich ekranach. */
  mobileMenuToggle: Locator;
  logout: Locator;
}

/**
 * Nawigacja aplikacji (wstrzykiwana dynamicznie na każdej stronie).
 *
 * Wylogowanie robimy z nawigacji, a nie przyciskiem w nagłówku profilu: na stronie
 * profilu dwa przyciski mają ten sam id="logout-btn", a skrypty podpinają obsługę
 * przez getElementById – przycisk profilu bywa martwy (patrz README → Znalezione błędy).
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

  async logout(): Promise<void> {
    await test.step("Wyloguj z menu nawigacji", async () => {
      if (await this.buttons.mobileMenuToggle.isVisible()) {
        await this.buttons.mobileMenuToggle.click();
      }
      await this.buttons.logout.click();
    });
  }
}
