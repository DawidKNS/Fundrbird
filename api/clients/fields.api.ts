import type { APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import type { NewField } from "@api/models/field.model";

/** User's farm fields – /fields. All methods return the raw response. */
export class FieldsApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * Gets the user's fields (GET /fields).
   *
   * @param token Session token of the fields owner.
   * @returns Raw response with the list of fields.
   */
  list(token: string): Promise<APIResponse> {
    return this.client.get("fields", { token });
  }

  /**
   * Adds a field (POST /fields).
   *
   * @param token Session token of the field owner.
   * @param field Field name and area.
   * @returns Raw response – expected status 201.
   */
  create(token: string, field: NewField): Promise<APIResponse> {
    return this.client.post("fields", field, { token });
  }

  /**
   * Updates a field (PUT /fields/:id).
   *
   * @param token Session token of the field owner.
   * @param id Field id.
   * @param field New name and area.
   * @returns Raw response – expected status 200.
   */
  update(token: string, id: number, field: NewField): Promise<APIResponse> {
    return this.client.put(`fields/${id}`, field, { token });
  }

  /**
   * Deletes a field (DELETE /fields/:id).
   *
   * @param token Session token of the field owner.
   * @param id Field id.
   * @returns Raw response – expected status 200.
   */
  remove(token: string, id: number): Promise<APIResponse> {
    return this.client.delete(`fields/${id}`, { token });
  }
}
