import type { Page } from "@playwright/test";
import { BasePage } from "@pages/base.page";

/**
 * HomePage – "/", the landing page for guests.
 * Navigation to other pages goes through the shared header (`header`).
 */
export class HomePage extends BasePage {
  readonly path = "/";

  constructor(page: Page) {
    super(page);
  }
}
