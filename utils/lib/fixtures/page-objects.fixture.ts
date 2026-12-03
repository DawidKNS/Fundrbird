import { test as base } from "@playwright/test";
import { LoginPage } from "@pages/login.page";
import { RegisterPage } from "@pages/register.page";
import { ProfilePage } from "@pages/profile.page";
import { FinancialPage } from "@pages/financial.page";

/**
 * Fixture'y Page Objectów – w teście: async ({ loginPage }) => ...
 * Nowa strona = nowy wpis w typie i w extend.
 */
type PageObjects = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  profilePage: ProfilePage;
  financialPage: FinancialPage;
};

export const test = base.extend<PageObjects>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  financialPage: async ({ page }, use) => use(new FinancialPage(page)),
});
