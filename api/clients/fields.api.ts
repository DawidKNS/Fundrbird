import type { APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import type { NewField } from "@api/models/field.model";

/** Pola uprawne użytkownika – /fields. */
export class FieldsApi {
  constructor(private readonly client: ApiClient) {}

  list(token: string): Promise<APIResponse> {
    return this.client.get("fields", { token });
  }

  create(token: string, field: NewField): Promise<APIResponse> {
    return this.client.post("fields", field, { token });
  }

  update(token: string, id: number, field: NewField): Promise<APIResponse> {
    return this.client.put(`fields/${id}`, field, { token });
  }

  remove(token: string, id: number): Promise<APIResponse> {
    return this.client.delete(`fields/${id}`, { token });
  }
}
