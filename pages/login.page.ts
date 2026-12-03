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
 *  - lokatory w grupach elements / buttons (data-testid z aplikacji),
 *  - metody opisują intencję użytkownika, a nie pojedyncze kliknięcia,
 *  - asercje dotyczące strony jako metody expect*().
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

  async login({ email, password }: Credentials): Promise<void> {
    await test.step(`Zaloguj jako ${email}`, async () => {
      await this.elements.emailInput.fill(email);
      await this.elements.passwordInput.fill(password);
      await this.buttons.loginButton.click();
    });
  }
}
