import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Powiadomienia (toasty) – współdzielone przez wszystkie strony aplikacji.
 * Każde powiadomienie ma role="alert" i klasę z typem: success | error | info.
 */
export class NotificationComponent {
  readonly alerts: Locator;

  constructor(page: Page) {
    this.alerts = page.getByRole("alert");
  }

  async expectSuccess(message: string): Promise<void> {
    await this.expectNotification("success", message);
  }

  async expectError(message: string): Promise<void> {
    await this.expectNotification("error", message);
  }

  private async expectNotification(type: "success" | "error", message: string): Promise<void> {
    const notification = this.alerts.filter({ hasText: message });
    await expect(notification).toBeVisible();
    await expect(notification).toHaveClass(new RegExp(`\\b${type}\\b`));
  }
}
