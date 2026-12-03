import type { APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";

/** Profile of the logged-in user – /users/profile. */
export class UsersApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * Gets the profile (GET /users/profile).
   *
   * @param token Session token; without a token the API returns 401 (tested on purpose).
   * @returns Raw response.
   */
  getProfile(token?: string): Promise<APIResponse> {
    return this.client.get("users/profile", { token });
  }

  /**
   * Deletes the logged-in user's account (DELETE /users/profile).
   * Note: the next new user may take over the deleted account's data (known bug, see README).
   *
   * @param token Session token of the account to delete.
   * @returns Raw response – expected status 200.
   */
  deleteProfile(token: string): Promise<APIResponse> {
    return this.client.delete("users/profile", { token });
  }
}
