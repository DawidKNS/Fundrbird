import type { Page } from "@playwright/test";
import type { UserProfile } from "@api/models/user.model";
import { ApiMock } from "./api-mock";

/**
 * Mocked session: the frontend validates the token via GET /authorization
 * and loads the profile – both endpoints respond with the given user,
 * so the page "thinks" it is logged in and no backend is needed.
 */
export class SessionMock extends ApiMock {
  constructor(page: Page, apiPath: string) {
    super(page, apiPath);
  }

  /**
   * Mocks the session endpoints so they return the given user.
   * Session cookies are set separately by the `mockedUser` fixture.
   *
   * @param user Profile of the logged-in user.
   */
  async signedInAs(user: UserProfile): Promise<void> {
    await this.respondWithSuccess("authorization", user);
    await this.respondWithSuccess("users/profile", user);
  }
}
