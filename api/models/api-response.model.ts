/**
 * Common "envelope" of Rolnopol REST API responses:
 *   success → { success: true, timestamp, data, message? }
 *   error   → { success: false, timestamp, error }
 */
export interface ApiSuccess<T> {
  success: true;
  timestamp: string;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  timestamp: string;
  error: string;
}

export type ApiResponseBody<T> = ApiSuccess<T> | ApiError;
