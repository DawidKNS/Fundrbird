import { faker } from "@faker-js/faker";
import type { NewUser } from "@api/models/user.model";

/**
 * Creates a unique user on every call → tests do not share data
 * and can safely run in parallel.
 *
 * Application rules:
 *  - displayedName: 3–20 characters, letters/digits/spaces/-/_,
 *  - password: also meets the "strong password" policy (upper, lower, digit, special char).
 *
 * @param overrides Fields to set explicitly (e.g. an existing email).
 * @returns Registration data of a new user.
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
