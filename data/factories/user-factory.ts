import { faker } from "@faker-js/faker";
import type { NewUser } from "@api/models/user.model";

/**
 * Unikalny użytkownik na każde wywołanie → testy nie dzielą danych
 * i mogą bezpiecznie biec równolegle.
 *
 * Reguły aplikacji:
 *  - displayedName: 3–20 znaków, litery/cyfry/spacje/-/_,
 *  - hasło: spełnia też politykę "silnego hasła" (wielka, mała litera, cyfra, znak specjalny).
 */
export const createUser = (overrides: Partial<NewUser> = {}): NewUser => {
  const firstName = faker.person
    .firstName()
    .replace(/[^A-Za-z]/g, "")
    .slice(0, 14);

  return {
    email: `qa.${faker.string.alphanumeric({ length: 12, casing: "lower" })}@example.com`,
    displayedName: `${firstName} QA`,
    password: `${faker.internet.password({ length: 10 })}aA1!`,
    ...overrides,
  };
};
