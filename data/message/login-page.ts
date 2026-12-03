/**
 * Komunikaty autoryzacji – zwracane przez API i pokazywane w powiadomieniach UI.
 * Import: import { AuthMessage } from "@dataMessage/login-page";
 */
export const AuthMessage = {
  invalidCredentials: "Invalid credentials",
  userAlreadyExists: "User with this email already exists",
  accessTokenRequired: "Access token required",
} as const;
