export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export type ToolName =
  | "caprover_status"
  | "list_apps"
  | "get_app"
  | "get_app_logs"
  | "get_domains"
  | "deployment_history"
  | "create_app"
  | "set_env"
  | "deploy_image"
  | "scale_app"
  | "set_domain"
  | "enable_https"
  | "restart_app";

export interface ToolDefinition {
  name: ToolName;
  title: string;
  description: string;
  annotations?: Record<string, JsonValue>;
  inputSchema: JsonObject;
  outputSchema?: JsonObject;
}

export interface ToolTextContent {
  type: "text";
  text: string;
}

export interface ToolResult<TStructured = JsonObject> {
  content: ToolTextContent[];
  structuredContent: TStructured;
  isError?: boolean;
}

export interface ToolCall {
  name: ToolName;
  arguments: Record<string, unknown>;
}

export interface ToolCallContext {
  adapters: import("./adapters/types.js").AdapterSet;
  policy: import("./tools/policy.js").Policy;
  audit: import("./runtime/logger.js").AuditLogger;
  now?: () => Date;
}

export type ToolHandler<TStructured = unknown> = (
  args: Record<string, unknown>,
  context: ToolCallContext,
) => Promise<ToolResult<TStructured>>;
