import { test, expect } from "@lib/base-tests";
import { TAGS, tagSet } from "@dataStatic/test-tags";
import { AuthMessage } from "@dataMessage/login-page";
import { createUser } from "@dataFactory/user-factory";
import { expectFailure, expectSuccess } from "@utils/helpers/api-assertions.helper";
import type { AuthData, UserProfile } from "@api/models/user.model";

test.describe("Auth API – rejestracja, logowanie i dostęp do zasobów chronionych", () => {
  test(
    "token z rejestracji daje dostęp do profilu nowego użytkownika",
    { tag: tagSet(TAGS.API, TAGS.SMOKE, TAGS.CRITICAL) },
    async ({ authApi, usersApi }) => {
      const user = createUser();

      const registration = await expectSuccess<AuthData>(await authApi.register(user), 201);

      expect(registration.user).toMatchObject({
        email: user.email,
        displayedName: user.displayedName,
        isActive: true,
      });
      expect(registration.user).not.toHaveProperty("password");
      expect(registration.token).toEqual(expect.any(String));

      const profile = await expectSuccess<UserProfile>(
        await usersApi.getProfile(registration.token),
        200,
      );
      expect(profile).toMatchObject({ id: registration.user.id, email: user.email });
    },
  );

  test(
    "zarejestrowany użytkownik loguje się i otrzymuje nowy token",
    { tag: tagSet(TAGS.API, TAGS.CRITICAL) },
    async ({ authApi, registeredUser }) => {
      const login = await expectSuccess<AuthData>(await authApi.login(registeredUser.user), 200);

      expect(login.user.id).toBe(registeredUser.userId);
      expect(login.user.lastLogin).not.toBeNull();
      expect(login.token).toEqual(expect.any(String));
    },
  );

  test(
    "logowanie z błędnym hasłem jest odrzucane (401)",
    { tag: tagSet(TAGS.API, TAGS.REGRESSION) },
    async ({ authApi, registeredUser }) => {
      const response = await authApi.login({
        email: registeredUser.user.email,
        password: `${registeredUser.user.password}-wrong`,
      });

      await expectFailure(response, 401, AuthMessage.invalidCredentials);
    },
  );

  test(
    "nie można założyć dwóch kont na ten sam email (409)",
    { tag: tagSet(TAGS.API, TAGS.REGRESSION) },
    async ({ authApi, registeredUser }) => {
      const duplicate = createUser({ email: registeredUser.user.email });

      await expectFailure(await authApi.register(duplicate), 409, AuthMessage.userAlreadyExists);
    },
  );

  test(
    "zasób chroniony bez tokenu zwraca 401",
    { tag: tagSet(TAGS.API, TAGS.REGRESSION) },
    async ({ usersApi }) => {
      await expectFailure(await usersApi.getProfile(), 401, AuthMessage.accessTokenRequired);
    },
  );
});
