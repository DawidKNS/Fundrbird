import { expect, type APIResponse } from "@playwright/test";
import type { ApiError, ApiResponseBody, ApiSuccess } from "@api/models/api-response.model";

/** Opis odpowiedzi doklejany do asercji – przy błędzie od razu widać, co zwróciło API. */
const describeResponse = async (response: APIResponse): Promise<string> =>
  `${response.url()} → ${response.status()} ${await response.text()}`;

/**
 * Sprawdza status i kopertę sukcesu, zwraca otypowane `data`.
 *   const user = await expectSuccess<UserProfile>(response, 200);
 */
export async function expectSuccess<T>(response: APIResponse, status: number): Promise<T> {
  expect(response.status(), await describeResponse(response)).toBe(status);
  const body = (await response.json()) as ApiResponseBody<T>;
  expect(body.success, await describeResponse(response)).toBe(true);
  return (body as ApiSuccess<T>).data;
}

/**
 * Sprawdza status i kopertę błędu (oraz opcjonalnie treść komunikatu).
 *   await expectFailure(response, 401, AuthMessage.invalidCredentials);
 */
export async function expectFailure(
  response: APIResponse,
  status: number,
  message?: string,
): Promise<ApiError> {
  expect(response.status(), await describeResponse(response)).toBe(status);
  const body = (await response.json()) as ApiError;
  expect(body.success).toBe(false);
  if (message !== undefined) expect(body.error).toBe(message);
  return body;
}
