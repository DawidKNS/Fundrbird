import type { UserSession } from "@api/models/user.model";
import { createUser } from "@dataFactory/user-factory";
import { signInWithCookies } from "@utils/helpers/session.helper";
import { test as base } from "./api.fixture";

/**
 * Zarządzanie danymi testowymi.
 *
 * Każdy test dostaje WŁASNEGO, świeżo zarejestrowanego użytkownika (przez API):
 * brak współdzielonego stanu → testy są niezależne i biegną równolegle.
 *
 * Konta NIE są usuwane po teście – celowo. Aplikacja nadaje nowym użytkownikom
 * id = max(id) + 1 i nie usuwa danych finansowych razem z kontem, więc usunięcie
 * konta sprawia, że kolejny użytkownik "dziedziczy" jego saldo (znany błąd,
 * tests/api/account-deletion.test.ts). Porządek zapewnia przywrócenie bazy
 * do stanu bazowego na starcie sesji (utils/global-setup.ts).
 */
type TestDataFixtures = {
  /** Nowy użytkownik zarejestrowany przez API (dane + token). */
  registeredUser: UserSession;
  /** Jak registeredUser, a dodatkowo przeglądarka jest już zalogowana jego sesją. */
  authenticatedUser: UserSession;
};

export const test = base.extend<TestDataFixtures>({
  registeredUser: async ({ authApi }, use) => {
    await use(await authApi.registerUser(createUser()));
  },

  authenticatedUser: async ({ registeredUser, context, appConfig }, use) => {
    await signInWithCookies(context, appConfig.baseURL, {
      token: registeredUser.token,
      userId: registeredUser.userId,
      displayedName: registeredUser.user.displayedName,
    });
    await use(registeredUser);
  },
});
