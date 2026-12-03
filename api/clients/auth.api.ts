import { test, type APIResponse } from "@playwright/test";
import type { ApiClient } from "@utils/helpers/api-client.helper";
import { expectSuccess } from "@utils/helpers/api-assertions.helper";
import type { AuthData, Credentials, NewUser, UserSession } from "@api/models/user.model";

/**
 * Rejestracja i logowanie – POST /register, /login, /logout.
 *
 * Dwa poziomy metod:
 *  - surowe (register, login) → APIResponse, gdy test sprawdza samo API (statusy, błędy),
 *  - kroki (registerUser, loginUser) → asercja sukcesu + gotowe dane, gdy API służy
 *    tylko do przygotowania stanu (fixture'y, testy UI).
 */
export class AuthApi {
  constructor(private readonly client: ApiClient) {}

  register(user: NewUser): Promise<APIResponse> {
    return this.client.post("register", user);
  }

  login(credentials: Credentials): Promise<APIResponse> {
    return this.client.post("login", credentials);
  }

  logout(token: string): Promise<APIResponse> {
    return this.client.post("logout", undefined, { token });
  }

  async registerUser(user: NewUser): Promise<UserSession> {
    return test.step(`API: zarejestruj użytkownika ${user.email}`, async () => {
      const data = await expectSuccess<AuthData>(await this.register(user), 201);
      return { user, userId: data.user.id, token: data.token };
    });
  }

  async loginUser(credentials: Credentials): Promise<AuthData> {
    return test.step(`API: zaloguj ${credentials.email}`, async () =>
      expectSuccess<AuthData>(await this.login(credentials), 200));
  }
}
