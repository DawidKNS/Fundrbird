import { test, type Locator, type Page } from "@playwright/test";
import { BasePage } from "@pages/base.page";
import type { Credentials } from "@api/models/user.model";

interface Elements {
  emailInput: Locator;
  passwordInput: Locator;
}

interface Buttons {
  loginButton: Locator;
}

/**
 * LoginPage – /login.html.
 *  - locators grouped in elements / buttons (data-testid from the app),
 *  - methods describe user intent, not single clicks,
 *  - page assertions as expect*() methods.
 */
export class LoginPage extends BasePage {
  readonly path = "/login.html";
  readonly elements: Elements;
  readonly buttons: Buttons;

  constructor(page: Page) {
    super(page);
    this.elements = {
      emailInput: page.getByTestId("email-input"),
      passwordInput: page.getByTestId("password-input"),
    };
    this.buttons = {
      loginButton: page.getByTestId("login-submit-btn"),
    };
  }

  /**
   * Fills in the form and clicks "Login". Does not check the result – assertions live in the test.
   *
   * @param credentials Email and password.
   */
  async login({ email, password }: Credentials): Promise<void> {
    await test.step(`Log in as ${email}`, async () => {
      await this.elements.emailInput.fill(email);
      await this.elements.passwordInput.fill(password);
      await this.buttons.loginButton.click();
    });
  }
}
