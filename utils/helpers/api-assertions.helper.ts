import { expect, type APIResponse } from "@playwright/test";
import type { ApiError, ApiResponseBody, ApiSuccess } from "@api/models/api-response.model";

/** Response description attached to assertions – on failure you immediately see what the API returned. */
const describeResponse = async (response: APIResponse): Promise<string> =>
  `${response.url()} → ${response.status()} ${await response.text()}`;

/**
 * Asserts the status and the success envelope, returns typed `data`.
 *   const user = await expectSuccess<UserProfile>(response, 200);
 *
 * @param response API response.
 * @param status Expected HTTP status.
 * @returns The `data` field of the response.
 */
export async function expectSuccess<T>(response: APIResponse, status: number): Promise<T> {
  expect(response.status(), await describeResponse(response)).toBe(status);
  const body = (await response.json()) as ApiResponseBody<T>;
  expect(body.success, await describeResponse(response)).toBe(true);
  return (body as ApiSuccess<T>).data;
}

/**
 * Asserts the status and the error envelope (and optionally the error message).
 *   await expectFailure(response, 401, AuthMessage.invalidCredentials);
 *
 * @param response API response.
 * @param status Expected HTTP status.
 * @param message Expected error message (optional).
 * @returns The error body.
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
