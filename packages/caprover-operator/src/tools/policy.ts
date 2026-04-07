export interface Policy {
  allowedApps: string[];
  maxLogLines: number;
  defaultDryRun: boolean;
  allowLiveMutations: boolean;
  redactEnvValues: boolean;
  redactLogPatterns: RegExp[];
  auditLogPath: string;
}

export const defaultPolicy: Policy = {
  allowedApps: ["api", "web", "worker", "docs"],
  maxLogLines: 500,
  defaultDryRun: true,
  allowLiveMutations: false,
  redactEnvValues: true,
  redactLogPatterns: [
    /authorization:\s*bearer\s+\S+/gi,
    /api[_-]?key["'=:\s]+\S+/gi,
    /secret["'=:\s]+\S+/gi,
    /password["'=:\s]+\S+/gi,
    /token["'=:\s]+\S+/gi
  ],
  auditLogPath: ".audit/caprover-mcp.ndjson"
};
