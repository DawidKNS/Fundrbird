import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Notifications (toasts) – shared by all application pages.
 * Every notification has role="alert" and a class with its type: success | error | info.
 */
export class NotificationComponent {
  readonly alerts: Locator;

  constructor(page: Page) {
    this.alerts = page.getByRole("alert");
  }

  /**
   * Asserts that a success notification with the given text is visible.
   *
   * @param message Notification text (a fragment is enough).
   */
  async expectSuccess(message: string): Promise<void> {
    await this.expectNotification("success", message);
  }

  /**
   * Asserts that an error notification with the given text is visible.
   *
   * @param message Notification text (a fragment is enough).
   */
  async expectError(message: string): Promise<void> {
    await this.expectNotification("error", message);
  }

  private async expectNotification(type: "success" | "error", message: string): Promise<void> {
    const notification = this.alerts.filter({ hasText: message });
    await expect(notification).toBeVisible();
    await expect(notification).toHaveClass(new RegExp(`\\b${type}\\b`));
  }
}
