import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { createField } from "@dataFactory/field-factory";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";
import type { Field } from "@api/models/field.model";

test.describe("Fields API – user's farm fields", () => {
  test(
    "full field lifecycle: create, update and delete",
    { tag: tagSet(TAGS.API, TAGS.REGRESSION) },
    async ({ fieldsApi, registeredUser: { token, userId } }) => {
      const newField = createField();
      const created = await expectSuccess<Field>(await fieldsApi.create(token, newField), 201);
      expect(created).toMatchObject({ ...newField, userId });

      const changes = createField();
      const updated = await expectSuccess<Field>(
        await fieldsApi.update(token, created.id, changes),
        200,
      );
      expect(updated).toMatchObject({ id: created.id, ...changes });

      await expectSuccess(await fieldsApi.remove(token, created.id), 200);

      const fields = await expectSuccess<Field[]>(await fieldsApi.list(token), 200);
      expect(fields.map((field) => field.id)).not.toContain(created.id);
    },
  );

  test(
    "field with an empty name and negative area is rejected",
    {
      tag: tagSet(TAGS.API, TAGS.KNOWN_BUG),
      annotation: {
        type: "known-bug",
        description:
          "POST /fields does not validate input: it returns 201 for name='' and area<0. " +
          "The test expects 400 and is marked with test.fail() – once the bug is fixed, " +
          "the test will 'unexpectedly pass' and the marker must be removed.",
      },
    },
    async ({ fieldsApi, registeredUser: { token } }) => {
      test.fail();

      const response = await fieldsApi.create(token, { name: "", area: -1 });

      expect(response.status()).toBe(400);
    },
  );
});
