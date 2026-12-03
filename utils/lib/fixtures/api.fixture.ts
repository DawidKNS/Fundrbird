import { ApiClient } from "@utils/helpers/api-client.helper";
import { AuthApi } from "@api/clients/auth.api";
import { UsersApi } from "@api/clients/users.api";
import { FinancialApi } from "@api/clients/financial.api";
import { FieldsApi } from "@api/clients/fields.api";
import { test as base } from "./options.fixture";

/**
 * Klienci API – nie wymagają przeglądarki. Kontekst HTTP jest tworzony per test
 * i zamykany automatycznie po teście.
 */
type ApiFixtures = {
  apiClient: ApiClient;
  authApi: AuthApi;
  usersApi: UsersApi;
  financialApi: FinancialApi;
  fieldsApi: FieldsApi;
};

export const test = base.extend<ApiFixtures>({
  apiClient: async ({ playwright, appConfig }, use) => {
    const context = await playwright.request.newContext({
      baseURL: `${appConfig.apiBaseURL}/`,
      extraHTTPHeaders: { Accept: "application/json" },
    });
    await use(new ApiClient(context));
    await context.dispose();
  },
  authApi: async ({ apiClient }, use) => use(new AuthApi(apiClient)),
  usersApi: async ({ apiClient }, use) => use(new UsersApi(apiClient)),
  financialApi: async ({ apiClient }, use) => use(new FinancialApi(apiClient)),
  fieldsApi: async ({ apiClient }, use) => use(new FieldsApi(apiClient)),
});
