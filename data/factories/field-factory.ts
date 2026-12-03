import { faker } from "@faker-js/faker";
import type { NewField } from "@api/models/field.model";

/**
 * Creates farm field data with a unique-looking name and a random area.
 *
 * @param overrides Fields to set explicitly.
 * @returns New field data.
 */
export const createField = (overrides: Partial<NewField> = {}): NewField => ({
  name: `Field ${faker.location.street()}`.slice(0, 40),
  area: faker.number.float({ min: 0.5, max: 120, fractionDigits: 2 }),
  ...overrides,
});
