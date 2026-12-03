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

interface Links {
  register: Locator;
  home: Locator;
}

/**
 * LoginPage – /login.html.
 *  - locators by data-testid (an explicit contract with the developers),
 *  - methods describe user intent, not single clicks,
 *  - page assertions as expect*() methods.
 */
export class LoginPage extends BasePage {
  readonly path = "/login.html";
  readonly elements: Elements;
  readonly buttons: Buttons;
  readonly links: Links;

  constructor(page: Page) {
    super(page);
    this.elements = {
      emailInput: page.getByTestId("email-input"),
      passwordInput: page.getByTestId("password-input"),
    };
    this.buttons = {
      loginButton: page.getByTestId("login-submit-btn"),
    };
    this.links = {
      register: page.getByTestId("register-link"),
      home: page.getByTestId("home-link"),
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

  /** Opens the registration page with the "Register here" link. */
  async goToRegistration(): Promise<void> {
    await test.step("Go to registration from the login page", async () => {
      await this.links.register.click();
    });
  }

  /** Returns to the home page with the "Back to Home" link. */
  async goToHome(): Promise<void> {
    await test.step("Go back to the home page", async () => {
      await this.links.home.click();
    });
  }
}
