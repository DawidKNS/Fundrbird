/**
 * Wspólna "koperta" odpowiedzi REST API Rolnopol:
 *   sukces → { success: true, timestamp, data, message? }
 *   błąd   → { success: false, timestamp, error }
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
