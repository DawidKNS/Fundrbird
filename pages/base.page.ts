import { expect, test, type Page } from "@playwright/test";
import { HeaderComponent } from "@pages/components/header.component";
import { NotificationComponent } from "@pages/components/notification.component";

/**
 * Base class of Page Objects.
 *  - `path` is relative to baseURL from playwright.config.ts (e.g. "/login.html"),
 *  - gives every page navigation, an "is opened" check and shared components:
 *    header (menu) and notifications.
 */
export abstract class BasePage {
  abstract readonly path: string;
  readonly header: HeaderComponent;
  readonly notifications: NotificationComponent;

  protected constructor(readonly page: Page) {
    this.header = new HeaderComponent(page);
    this.notifications = new NotificationComponent(page);
  }

  /** Opens the page at `path` (relative to baseURL). */
  async navigateTo(): Promise<void> {
    await test.step(`Open ${this.path}`, async () => {
      await this.page.goto(this.path);
    });
  }

  /** Asserts that the browser is on this page (compares the URL path only). */
  async expectToBeOpened(): Promise<void> {
    await expect(this.page).toHaveURL((url) => url.pathname === this.path);
  }

  /** Asserts that the browser has left this page (e.g. after logout or a redirect). */
  async expectNotOpened(): Promise<void> {
    await expect(this.page).not.toHaveURL((url) => url.pathname === this.path);
  }
}
