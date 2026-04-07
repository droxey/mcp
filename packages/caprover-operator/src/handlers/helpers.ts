import type { AppState } from "../adapters/types.js";
import { ERROR_CODES, ToolExecutionError, isJsonObject } from "../tools/errors.js";
import type { Policy } from "../tools/policy.js";

export function requireString(args: Record<string, unknown>, key: string): string {
  const value = args[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected non-empty string for '${key}'.`);
  }
  return value;
}

export function optionalString(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected string for '${key}'.`);
  }
  return value;
}

export function requireInteger(args: Record<string, unknown>, key: string): number {
  const value = args[key];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected integer for '${key}'.`);
  }
  return value;
}

export function optionalInteger(args: Record<string, unknown>, key: string, fallback: number): number {
  const value = args[key];
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected integer for '${key}'.`);
  }
  return value;
}

export function optionalBoolean(args: Record<string, unknown>, key: string): boolean | undefined {
  const value = args[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "boolean") {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected boolean for '${key}'.`);
  }
  return value;
}

export function requireStringArray(args: Record<string, unknown>, key: string): string[] {
  const value = args[key];
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected string[] for '${key}'.`);
  }
  return [...value];
}

export function optionalStringArray(args: Record<string, unknown>, key: string, fallback: string[] = []): string[] {
  const value = args[key];
  if (value === undefined) {
    return fallback;
  }
  return requireStringArray(args, key);
}

export function optionalStringMap(
  args: Record<string, unknown>,
  key: string,
  fallback: Record<string, string> = {},
): Record<string, string> {
  const value = args[key];
  if (value === undefined) {
    return fallback;
  }
  if (!isJsonObject(value)) {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected object for '${key}'.`);
  }

  const pairs = Object.entries(value);
  if (pairs.some(([, entry]) => typeof entry !== "string")) {
    throw new ToolExecutionError(ERROR_CODES.INVALID_ARGUMENT, `Expected string values in '${key}'.`);
  }

  return Object.fromEntries(pairs) as Record<string, string>;
}

export function resolveDryRun(args: Record<string, unknown>, policy: Policy): boolean {
  const explicit = optionalBoolean(args, "dryRun");
  if (explicit !== undefined) {
    return explicit;
  }
  return policy.defaultDryRun;
}

export function assertAllowedApp(appName: string, policy: Policy): void {
  if (!policy.allowedApps.includes(appName)) {
    throw new ToolExecutionError(
      ERROR_CODES.APP_NOT_ALLOWED,
      `App '${appName}' is not in the allowlist.`,
    );
  }
}

export function assertLiveMutationAllowed(dryRun: boolean, policy: Policy): void {
  if (!dryRun && !policy.allowLiveMutations) {
    throw new ToolExecutionError(
      ERROR_CODES.LIVE_MUTATIONS_DISABLED,
      "Live mutations are disabled. Re-run with dryRun=true or enable live mutations explicitly.",
    );
  }
}

export function requireExistingApp(app: AppState | null, appName: string): AppState {
  if (!app) {
    throw new ToolExecutionError(ERROR_CODES.APP_NOT_FOUND, `App '${appName}' was not found.`);
  }
  return app;
}
