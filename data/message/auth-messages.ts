/**
 * Authentication messages – returned by the API and shown in UI notifications.
 * Import: import { AuthMessage } from "@dataMessage/auth-messages";
 */
export const AuthMessage = {
  invalidCredentials: "Invalid credentials",
  userAlreadyExists: "User with this email already exists",
  accessTokenRequired: "Access token required",
} as const;
