import type { ToolDefinition } from "../types.js";

export const caproverTools: readonly ToolDefinition[] = [
  {
    name: "caprover_status",
    title: "CapRover Status",
    description: "Read CapRover server health and version details.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: { type: "object", additionalProperties: false, properties: {}, required: [] },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        serverUrl: { type: "string" },
        captainVersion: { type: "string" },
        healthy: { type: "boolean" },
        nodeCount: { type: "integer", minimum: 0 },
        notes: { type: "array", items: { type: "string" } }
      },
      required: ["serverUrl", "captainVersion", "healthy", "nodeCount", "notes"]
    }
  },
  {
    name: "list_apps",
    title: "List Apps",
    description: "List CapRover apps visible to this MCP server. Returns allowlisted apps only.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { namePrefix: { type: "string", minLength: 1, description: "Optional prefix filter." } },
      required: []
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        apps: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              name: { type: "string" },
              hasPersistentData: { type: "boolean" },
              instanceCount: { type: "integer", minimum: 0 },
              domains: { type: "array", items: { type: "string" } },
              status: { type: "string", enum: ["running", "stopped", "unknown"] }
            },
            required: ["name", "hasPersistentData", "instanceCount", "domains", "status"]
          }
        }
      },
      required: ["apps"]
    }
  },
  {
    name: "get_app",
    title: "Get App",
    description: "Read normalized state for a single app. Never returns secret values.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" } },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string" },
        imageName: { type: "string" },
        instanceCount: { type: "integer", minimum: 0 },
        domains: { type: "array", items: { type: "string" } },
        envKeys: { type: "array", items: { type: "string" } },
        volumes: { type: "array", items: { type: "string" } },
        lastDeployment: {
          type: "object",
          additionalProperties: false,
          properties: {
            source: { type: "string", enum: ["image", "tar", "git", "unknown"] },
            ref: { type: "string" },
            time: { type: "string", format: "date-time" }
          },
          required: ["source", "ref", "time"]
        }
      },
      required: ["name", "imageName", "instanceCount", "domains", "envKeys", "volumes", "lastDeployment"]
    }
  },
  {
    name: "get_app_logs",
    title: "Get App Logs",
    description: "Read bounded logs for a single app.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        lines: { type: "integer", minimum: 1, maximum: 500, default: 200 }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string" },
        lines: { type: "array", items: { type: "string" } },
        truncated: { type: "boolean" }
      },
      required: ["appName", "lines", "truncated"]
    }
  },
  {
    name: "get_domains",
    title: "Get Domains",
    description: "Read current domains and HTTPS status for a single app.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" } },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        domains: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: { domain: { type: "string" }, https: { type: "boolean" } },
            required: ["domain", "https"]
          }
        }
      },
      required: ["domains"]
    }
  },
  {
    name: "deployment_history",
    title: "Deployment History",
    description: "Read recent normalized deployment history for a single app.",
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 10 }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        deployments: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              time: { type: "string", format: "date-time" },
              source: { type: "string", enum: ["image", "tar", "git", "unknown"] },
              ref: { type: "string" },
              status: { type: "string", enum: ["success", "failed", "unknown"] }
            },
            required: ["time", "source", "ref", "status"]
          }
        }
      },
      required: ["deployments"]
    }
  },
  {
    name: "create_app",
    title: "Create App",
    description: "Create an app if missing. Safe to call repeatedly.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        hasPersistentData: { type: "boolean", default: false },
        description: { type: "string", maxLength: 200 },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        wouldCreate: { type: "boolean" },
        alreadyExists: { type: "boolean" },
        changes: { type: "array", items: { type: "string" } }
      },
      required: ["wouldCreate", "alreadyExists", "changes"]
    }
  },
  {
    name: "set_env",
    title: "Set Environment Variables",
    description: "Set and unset environment variables for one app. Returns changed keys only.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        set: { type: "object", additionalProperties: { type: "string" }, default: {} },
        unset: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        changedKeys: { type: "array", items: { type: "string" } },
        removedKeys: { type: "array", items: { type: "string" } },
        restartRequired: { type: "boolean" }
      },
      required: ["changedKeys", "removedKeys", "restartRequired"]
    }
  },
  {
    name: "deploy_image",
    title: "Deploy Image",
    description: "Deploy a container image to an existing app.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        image: { type: "string", minLength: 1 },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName", "image"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        currentImage: { type: "string" },
        targetImage: { type: "string" },
        wouldChange: { type: "boolean" }
      },
      required: ["currentImage", "targetImage", "wouldChange"]
    }
  },
  {
    name: "scale_app",
    title: "Scale App",
    description: "Set instance count for one app.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        instanceCount: { type: "integer", minimum: 0, maximum: 100 },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName", "instanceCount"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        currentInstanceCount: { type: "integer", minimum: 0 },
        targetInstanceCount: { type: "integer", minimum: 0 },
        wouldChange: { type: "boolean" }
      },
      required: ["currentInstanceCount", "targetInstanceCount", "wouldChange"]
    }
  },
  {
    name: "set_domain",
    title: "Set Domains",
    description: "Add and remove domains for one app.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        domainsToAdd: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
        domainsToRemove: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { changes: { type: "array", items: { type: "string" } } },
      required: ["changes"]
    }
  },
  {
    name: "enable_https",
    title: "Enable HTTPS",
    description: "Request HTTPS for a specific app domain.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        domain: { type: "string", minLength: 1 },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName", "domain"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        eligible: { type: "boolean" },
        wouldEnable: { type: "boolean" }
      },
      required: ["eligible", "wouldEnable"]
    }
  },
  {
    name: "restart_app",
    title: "Restart App",
    description: "Restart one app instance set. Safe to call repeatedly but still mutating.",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        appName: { type: "string", pattern: "^[a-z0-9][a-z0-9-]{1,62}$" },
        reason: { type: "string", maxLength: 200 },
        dryRun: { type: "boolean", default: true }
      },
      required: ["appName"]
    },
    outputSchema: {
      type: "object",
      additionalProperties: false,
      properties: { wouldRestart: { type: "boolean" } },
      required: ["wouldRestart"]
    }
  }
] as const;
