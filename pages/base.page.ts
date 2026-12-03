import { expect, test, type Page } from "@playwright/test";
import { HeaderComponent } from "@pages/components/header.component";
import { NotificationComponent } from "@pages/components/notification.component";

/**
 * Klasa bazowa Page Objectów.
 *  - `path` jest względny do baseURL z playwright.config.ts (np. "/login.html"),
 *  - daje każdej stronie nawigację, sprawdzenie otwarcia oraz komponenty
 *    współdzielone: nagłówek (menu) i powiadomienia.
 */
export abstract class BasePage {
  abstract readonly path: string;
  readonly header: HeaderComponent;
  readonly notifications: NotificationComponent;

  protected constructor(readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.notifications = new NotificationComponent(page);
  }

  async navigateTo(): Promise<void> {
    await test.step(`Otwórz ${this.path}`, async () => {
      await this.page.goto(this.path);
    });
  }

  async expectToBeOpened(): Promise<void> {
    await expect(this.page).toHaveURL((url) => url.pathname === this.path);
  }

  async expectNotOpened(): Promise<void> {
    await expect(this.page).not.toHaveURL((url) => url.pathname === this.path);
  }
}
