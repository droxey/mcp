import type { JsonObject, ToolResult } from "../types.js";

export const ERROR_CODES = {
  APP_NOT_ALLOWED: "APP_NOT_ALLOWED",
  APP_NOT_FOUND: "APP_NOT_FOUND",
  INVALID_ARGUMENT: "INVALID_ARGUMENT",
  INVALID_IMAGE_REF: "INVALID_IMAGE_REF",
  DOMAIN_NOT_ELIGIBLE: "DOMAIN_NOT_ELIGIBLE",
  LIVE_MUTATIONS_DISABLED: "LIVE_MUTATIONS_DISABLED",
  CAPROVER_AUTH_FAILED: "CAPROVER_AUTH_FAILED",
  CAPROVER_API_FAILED: "CAPROVER_API_FAILED",
  CAPROVER_CLI_FAILED: "CAPROVER_CLI_FAILED",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED"
} as const;

export type ToolErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export class ToolExecutionError extends Error {
  public readonly code: ToolErrorCode;
  public readonly retryable: boolean;

  public constructor(code: ToolErrorCode, message: string, retryable = false) {
    super(message);
    this.name = "ToolExecutionError";
    this.code = code;
    this.retryable = retryable;
  }
}

export function errorResult(
  code: ToolErrorCode,
  message: string,
  retryable = false,
): ToolResult<{ error: { code: string; message: string; retryable: boolean } }> {
  const structuredContent = {
    error: { code, message, retryable }
  };

  return {
    isError: true,
    content: [{ type: "text", text: message }],
    structuredContent
  };
}

export function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
