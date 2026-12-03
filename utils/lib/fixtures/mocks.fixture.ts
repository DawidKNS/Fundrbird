import type { UserProfile } from "@api/models/user.model";
import { FinancialApiMock } from "@utils/mocks/financial-api.mock";
import { SessionMock } from "@utils/mocks/session.mock";
import { signInWithCookies } from "@utils/helpers/session.helper";
import { test as base } from "./options.fixture";

/**
 * Mocki API dla testów integracyjnych frontendu.
 * Backend serwuje tylko statyczne pliki strony – dane i sesja pochodzą z mocków.
 */
type MockFixtures = {
  sessionMock: SessionMock;
  financialApiMock: FinancialApiMock;
  /** Przeglądarka "zalogowana" zamockowanym użytkownikiem (fałszywy token + mock /authorization). */
  mockedUser: UserProfile;
};

const MOCKED_USER: UserProfile = {
  id: 9001,
  email: "mocked.farmer@example.com",
  displayedName: "Mocked Farmer",
  isActive: true,
  lastLogin: null,
};

export const test = base.extend<MockFixtures>({
  sessionMock: async ({ page, appConfig }, use) => use(new SessionMock(page, appConfig.apiPath)),

  financialApiMock: async ({ page, appConfig }, use) =>
    use(new FinancialApiMock(page, appConfig.apiPath)),

  mockedUser: async ({ context, sessionMock, appConfig }, use) => {
    await sessionMock.signedInAs(MOCKED_USER);
    await signInWithCookies(context, appConfig.baseURL, {
      token: "mocked-session-token",
      userId: MOCKED_USER.id,
      displayedName: MOCKED_USER.displayedName,
    });
    await use(MOCKED_USER);
  },
});
