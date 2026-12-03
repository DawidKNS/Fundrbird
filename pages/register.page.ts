import { test, type Locator, type Page } from "@playwright/test";
import { BasePage } from "@pages/base.page";
import type { NewUser } from "@api/models/user.model";

interface Elements {
  emailInput: Locator;
  displayNameInput: Locator;
  passwordInput: Locator;
}

interface Buttons {
  createAccountButton: Locator;
}

/** RegisterPage – /register.html. */
export class RegisterPage extends BasePage {
  readonly path = "/register.html";
  readonly elements: Elements;
  readonly buttons: Buttons;

  constructor(page: Page) {
    super(page);
    this.elements = {
      emailInput: page.getByTestId("email-input"),
      displayNameInput: page.getByTestId("display-name-input"),
      passwordInput: page.getByTestId("password-input"),
    };
    this.buttons = {
      createAccountButton: page.getByTestId("register-submit-btn"),
    };
  }

  async register(user: NewUser): Promise<void> {
    await test.step(`Zarejestruj konto ${user.email}`, async () => {
      await this.elements.emailInput.fill(user.email);
      await this.elements.displayNameInput.fill(user.displayedName);
      await this.elements.passwordInput.fill(user.password);
      await this.buttons.createAccountButton.click();
    });
  }
}
