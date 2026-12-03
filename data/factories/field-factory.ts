import { faker } from "@faker-js/faker";
import type { NewField } from "@api/models/field.model";

export const createField = (overrides: Partial<NewField> = {}): NewField => ({
  name: `Pole ${faker.location.street()}`.slice(0, 40),
  area: faker.number.float({ min: 0.5, max: 120, fractionDigits: 2 }),
  ...overrides,
});
