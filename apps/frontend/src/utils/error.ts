import { AxiosError } from "axios";
import { ErrorResponse } from "@/types/api";

/**
 * Centralized error mapping layer that transforms raw API responses,
 * Axios errors, and HTTP status codes into human-readable user messages.
 */
export function extractErrorMessage(error: unknown): string {
  if (!error) return "An unexpected error occurred. Please try again.";
  if (typeof error === "string") return error;

  const errObj = error as any;
  const axiosError = error as AxiosError<ErrorResponse>;
  const response = axiosError.response || errObj?.response;
  const status = response?.status;
  const errorPayload = response?.data?.error || response?.data;
  const errorCode = errorPayload?.code;
  const rawMessage = errorPayload?.message || errObj?.message || "";

  // 1. HTTP 401 Unauthorized / Invalid Credentials
  if (status === 401 || errorCode === "INVALID_CREDENTIALS" || errorCode === "UNAUTHORIZED") {
    return "Invalid email or password.";
  }

  // 2. HTTP 403 Forbidden / Permission Denied
  if (status === 403 || errorCode === "PERMISSION_DENIED") {
    return "Your account is not allowed to perform this action.";
  }

  // 3. HTTP 404 Not Found
  if (status === 404) {
    return "The requested resource could not be found.";
  }

  // 4. HTTP 409 Conflict / Duplicate Email
  if (
    status === 409 ||
    errorCode === "EMAIL_ALREADY_REGISTERED" ||
    errorCode === "USER_ALREADY_EXISTS" ||
    rawMessage.toLowerCase().includes("already registered") ||
    rawMessage.toLowerCase().includes("already exists") ||
    rawMessage.toLowerCase().includes("user with this email")
  ) {
    return "This email is already registered. Please sign in or use a different email address.";
  }

  // 5. HTTP 422 Unprocessable Entity / Validation Errors
  if (status === 422) {
    if (
      rawMessage.toLowerCase().includes("email") &&
      (rawMessage.toLowerCase().includes("exist") ||
        rawMessage.toLowerCase().includes("register") ||
        rawMessage.toLowerCase().includes("already"))
    ) {
      return "This email is already registered. Please sign in or use a different email address.";
    }
    return "Please check the highlighted fields and try again.";
  }

  // 6. HTTP 429 Too Many Requests / Rate Limiting
  if (status === 429 || errorCode === "RATE_LIMITED") {
    return "Too many attempts. Please wait a few minutes before trying again.";
  }

  // 7. HTTP 500+ Internal Server Error
  if (status >= 500) {
    return "Something went wrong on our side. Please try again later.";
  }

  // 8. Network Error (No HTTP Response received)
  if (!response) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  // 9. Fallback: Return raw message only if friendly and clean
  if (
    rawMessage &&
    !rawMessage.includes("Request failed") &&
    !rawMessage.includes("status code") &&
    !rawMessage.includes("validation")
  ) {
    return rawMessage;
  }

  return "An unexpected error occurred. Please try again later.";
}
