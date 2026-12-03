import type { APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";

/** Profil zalogowanego użytkownika – /users/profile. */
export class UsersApi {
  constructor(private readonly client: ApiClient) {}

  getProfile(token?: string): Promise<APIResponse> {
    return this.client.get("users/profile", { token });
  }

  deleteProfile(token: string): Promise<APIResponse> {
    return this.client.delete("users/profile", { token });
  }
}
