import { test, type APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";
import type { AuthData, Credentials, NewUser, UserSession } from "@api/models/user.model";

/**
 * Registration and login – POST /register, /login, /logout.
 *
 * Two levels of methods:
 *  - raw (register, login) → APIResponse, when the test checks the API itself (statuses, errors),
 *  - steps (registerUser, loginUser) → assert success + return data, when the API is only
 *    used to prepare state (fixtures, UI tests).
 */
export class AuthApi {
  constructor(private readonly client: ApiClient) {}

  /**
   * Registers a user (POST /register). Does not check the result.
   *
   * @param user Registration data.
   * @returns Raw response – expected status 201, 409 when the email is taken.
   */
  register(user: NewUser): Promise<APIResponse> {
    return this.client.post("register", user);
  }

  /**
   * Logs a user in (POST /login). Does not check the result.
   *
   * @param credentials Email and password.
   * @returns Raw response – expected status 200, 401 for wrong credentials.
   */
  login(credentials: Credentials): Promise<APIResponse> {
    return this.client.post("login", credentials);
  }

  /**
   * Logs a session out (POST /logout).
   *
   * @param token Session token to invalidate.
   * @returns Raw response.
   */
  logout(token: string): Promise<APIResponse> {
    return this.client.post("logout", undefined, { token });
  }

  /**
   * Registers a user and asserts that registration succeeded (201).
   * Used to prepare data in fixtures and UI tests.
   *
   * @param user Registration data.
   * @returns User data, user id and session token.
   */
  async registerUser(user: NewUser): Promise<UserSession> {
    return test.step(`API: register user ${user.email}`, async () => {
      const data = await expectSuccess<AuthData>(await this.register(user), 201);
      return { user, userId: data.user.id, token: data.token };
    });
  }

  /**
   * Logs a user in and asserts that login succeeded (200).
   *
   * @param credentials Email and password.
   * @returns Login response data, including a new token.
   */
  async loginUser(credentials: Credentials): Promise<AuthData> {
    return test.step(`API: log in ${credentials.email}`, async () =>
      expectSuccess<AuthData>(await this.login(credentials), 200));
  }
}
