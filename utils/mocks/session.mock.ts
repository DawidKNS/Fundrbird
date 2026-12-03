import type { Page } from "@playwright/test";
import type { UserProfile } from "@api/models/user.model";
import { ApiMock } from "./api-mock";

/**
 * Zamockowana sesja: frontend sprawdza token przez GET /authorization
 * i pobiera profil – oba endpointy odpowiadają danymi podanego użytkownika,
 * więc strona "myśli", że jest zalogowana, a backend nie jest potrzebny.
 */
export class SessionMock extends ApiMock {
  constructor(page: Page, apiPath: string) {
    super(page, apiPath);
  }

  async signedInAs(user: UserProfile): Promise<void> {
    await this.respondWithSuccess("authorization", user);
    await this.respondWithSuccess("users/profile", user);
  }
}
