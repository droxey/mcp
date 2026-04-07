import type { AppState, DomainInfo } from "../adapters/types.js";
import type { ToolCallContext, ToolHandler, ToolName, ToolResult } from "../types.js";
import { errorResult, ToolExecutionError } from "../tools/errors.js";
import { redactLines } from "../runtime/redaction.js";
import {
  assertAllowedApp,
  assertLiveMutationAllowed,
  optionalInteger,
  optionalString,
  optionalStringArray,
  optionalStringMap,
  requireExistingApp,
  requireInteger,
  requireString,
  resolveDryRun,
} from "./helpers.js";

type HandlerMap = Record<ToolName, ToolHandler>;

function ok<TStructured>(summary: string, structuredContent: TStructured): ToolResult<TStructured> {
  return {
    content: [{ type: "text", text: summary }],
    structuredContent,
  };
}

function formatApp(app: AppState) {
  return {
    name: app.name,
    imageName: app.imageName,
    instanceCount: app.instanceCount,
    domains: app.domains,
    envKeys: app.envKeys,
    volumes: app.volumes,
    lastDeployment: {
      source: app.lastDeployment.source,
      ref: app.lastDeployment.ref,
      time: app.lastDeployment.time,
    },
  };
}

function formatDomains(domains: DomainInfo[]) {
  return domains.map((domain) => ({
    domain: domain.domain,
    https: domain.https,
  }));
}

async function withAudit<TStructured>(
  context: ToolCallContext,
  params: {
    tool: ToolName;
    appName?: string;
    dryRun: boolean;
    run: () => Promise<ToolResult<TStructured>>;
  },
): Promise<ToolResult<TStructured>> {
  try {
    const result = await params.run();
    await context.audit.write({
      time: (context.now ?? (() => new Date()))().toISOString(),
      tool: params.tool,
      appName: params.appName,
      dryRun: params.dryRun,
      result: result.isError ? "error" : "success",
    });
    return result;
  } catch (error) {
    await context.audit.write({
      time: (context.now ?? (() => new Date()))().toISOString(),
      tool: params.tool,
      appName: params.appName,
      dryRun: params.dryRun,
      result: "error",
      notes: [error instanceof Error ? error.message : String(error)],
    });
    throw error;
  }
}

export const handlers: HandlerMap = {
  caprover_status: async (_args, context) => {
    return await withAudit(context, {
      tool: "caprover_status",
      dryRun: true,
      run: async () => {
        const status = await context.adapters.cli.getStatus();
        return ok(`CapRover status: ${status.healthy ? "healthy" : "unhealthy"}.`, status);
      },
    });
  },

  list_apps: async (args, context) => {
    return await withAudit(context, {
      tool: "list_apps",
      dryRun: true,
      run: async () => {
        const namePrefix = optionalString(args, "namePrefix");
        const apps = await context.adapters.api.listApps(namePrefix);
        return ok(`Found ${apps.length} app(s).`, {
          apps: apps.map((app) => ({
            name: app.name,
            hasPersistentData: app.hasPersistentData,
            instanceCount: app.instanceCount,
            domains: app.domains,
            status: app.status,
          })),
        });
      },
    });
  },

  get_app: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);

    return await withAudit(context, {
      tool: "get_app",
      appName,
      dryRun: true,
      run: async () => {
        const app = requireExistingApp(await context.adapters.api.getApp(appName), appName);
        return ok(`Loaded app '${appName}'.`, formatApp(app));
      },
    });
  },

  get_app_logs: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);
    const requestedLines = optionalInteger(args, "lines", 200);
    const lines = Math.min(requestedLines, context.policy.maxLogLines);

    return await withAudit(context, {
      tool: "get_app_logs",
      appName,
      dryRun: true,
      run: async () => {
        const result = await context.adapters.cli.getAppLogs(appName, lines);
        return ok(`Loaded logs for '${appName}'.`, {
          appName: result.appName,
          lines: redactLines(result.lines, context.policy.redactLogPatterns),
          truncated: result.truncated || result.lines.length > lines,
        });
      },
    });
  },

  get_domains: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);

    return await withAudit(context, {
      tool: "get_domains",
      appName,
      dryRun: true,
      run: async () => {
        const domains = await context.adapters.api.getDomains(appName);
        return ok(`Loaded ${domains.length} domain(s) for '${appName}'.`, {
          domains: formatDomains(domains),
        });
      },
    });
  },

  deployment_history: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);
    const limit = optionalInteger(args, "limit", 10);

    return await withAudit(context, {
      tool: "deployment_history",
      appName,
      dryRun: true,
      run: async () => {
        const deployments = await context.adapters.api.getDeploymentHistory(appName, limit);
        return ok(`Loaded ${deployments.length} deployment event(s) for '${appName}'.`, {
          deployments: deployments.map((deployment) => ({
            time: deployment.time,
            source: deployment.source,
            ref: deployment.ref,
            status: deployment.status ?? "unknown",
          })),
        });
      },
    });
  },

  create_app: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);
    const hasPersistentData = Boolean(args.hasPersistentData ?? false);
    const description = optionalString(args, "description");
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "create_app",
      appName,
      dryRun,
      run: async () => {
        const current = await context.adapters.api.getApp(appName);
        const alreadyExists = current !== null;
        const changes = alreadyExists ? [] : [`create app ${appName}`];

        if (dryRun || alreadyExists) {
          return ok(
            alreadyExists
              ? `App '${appName}' already exists.`
              : `Dry-run: app '${appName}' would be created.`,
            {
              wouldCreate: !alreadyExists,
              alreadyExists,
              changes,
            },
          );
        }

        await context.adapters.api.createApp({
          appName,
          hasPersistentData,
          description,
        });

        return ok(`Created app '${appName}'.`, {
          wouldCreate: true,
          alreadyExists: false,
          changes,
        });
      },
    });
  },

  set_env: async (args, context) => {
    const appName = requireString(args, "appName");
    assertAllowedApp(appName, context.policy);
    const set = optionalStringMap(args, "set");
    const unset = optionalStringArray(args, "unset");
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "set_env",
      appName,
      dryRun,
      run: async () => {
        const app = requireExistingApp(await context.adapters.api.getApp(appName), appName);
        const changedKeys = Object.keys(set).filter((key) => !app.envKeys.includes(key));
        const removedKeys = unset.filter((key) => app.envKeys.includes(key));
        const restartRequired = changedKeys.length > 0 || removedKeys.length > 0;

        if (dryRun || !restartRequired) {
          return ok(
            restartRequired
              ? `Dry-run: env for '${appName}' would change.`
              : `No env changes needed for '${appName}'.`,
            {
              changedKeys,
              removedKeys,
              restartRequired,
            },
          );
        }

        await context.adapters.api.setEnv({ appName, set, unset });

        return ok(`Updated env for '${appName}'.`, {
          changedKeys,
          removedKeys,
          restartRequired,
        });
      },
    });
  },

  deploy_image: async (args, context) => {
    const appName = requireString(args, "appName");
    const image = requireString(args, "image");
    assertAllowedApp(appName, context.policy);
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "deploy_image",
      appName,
      dryRun,
      run: async () => {
        const app = requireExistingApp(await context.adapters.api.getApp(appName), appName);
        const wouldChange = app.imageName !== image;

        if (dryRun || !wouldChange) {
          return ok(
            wouldChange
              ? `Dry-run: image for '${appName}' would change.`
              : `Image for '${appName}' is already current.`,
            {
              currentImage: app.imageName,
              targetImage: image,
              wouldChange,
            },
          );
        }

        await context.adapters.cli.deployImage({ appName, image });

        return ok(`Deployed image to '${appName}'.`, {
          currentImage: app.imageName,
          targetImage: image,
          wouldChange: true,
        });
      },
    });
  },

  scale_app: async (args, context) => {
    const appName = requireString(args, "appName");
    const instanceCount = requireInteger(args, "instanceCount");
    assertAllowedApp(appName, context.policy);
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "scale_app",
      appName,
      dryRun,
      run: async () => {
        const app = requireExistingApp(await context.adapters.api.getApp(appName), appName);
        const wouldChange = app.instanceCount !== instanceCount;

        if (dryRun || !wouldChange) {
          return ok(
            wouldChange
              ? `Dry-run: scale '${appName}' from ${app.instanceCount} to ${instanceCount}.`
              : `Scale for '${appName}' is already ${instanceCount}.`,
            {
              currentInstanceCount: app.instanceCount,
              targetInstanceCount: instanceCount,
              wouldChange,
            },
          );
        }

        await context.adapters.api.scaleApp({ appName, instanceCount });

        return ok(`Scaled '${appName}' to ${instanceCount}.`, {
          currentInstanceCount: app.instanceCount,
          targetInstanceCount: instanceCount,
          wouldChange: true,
        });
      },
    });
  },

  set_domain: async (args, context) => {
    const appName = requireString(args, "appName");
    const domainsToAdd = optionalStringArray(args, "domainsToAdd");
    const domainsToRemove = optionalStringArray(args, "domainsToRemove");
    assertAllowedApp(appName, context.policy);
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "set_domain",
      appName,
      dryRun,
      run: async () => {
        const currentDomains = await context.adapters.api.getDomains(appName);
        const currentNames = new Set(currentDomains.map((domain) => domain.domain));

        const changes = [
          ...domainsToAdd.filter((domain) => !currentNames.has(domain)).map((domain) => `add ${domain}`),
          ...domainsToRemove.filter((domain) => currentNames.has(domain)).map((domain) => `remove ${domain}`),
        ];

        if (dryRun || changes.length === 0) {
          return ok(
            changes.length > 0
              ? `Dry-run: domains for '${appName}' would change.`
              : `No domain changes needed for '${appName}'.`,
            { changes },
          );
        }

        await context.adapters.api.setDomains({ appName, domainsToAdd, domainsToRemove });

        return ok(`Updated domains for '${appName}'.`, { changes });
      },
    });
  },

  enable_https: async (args, context) => {
    const appName = requireString(args, "appName");
    const domain = requireString(args, "domain");
    assertAllowedApp(appName, context.policy);
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "enable_https",
      appName,
      dryRun,
      run: async () => {
        const domains = await context.adapters.api.getDomains(appName);
        const current = domains.find((entry) => entry.domain === domain);
        const alreadyEnabled = current?.https === true;
        const eligible = Boolean(current);

        if (dryRun || alreadyEnabled || !eligible) {
          return ok(
            alreadyEnabled
              ? `HTTPS is already enabled for '${domain}'.`
              : eligible
                ? `Dry-run: HTTPS would be enabled for '${domain}'.`
                : `Domain '${domain}' is not currently attached to '${appName}'.`,
            {
              eligible,
              wouldEnable: eligible && !alreadyEnabled,
            },
          );
        }

        await context.adapters.api.enableHttps({ appName, domain });

        return ok(`Enabled HTTPS for '${domain}'.`, {
          eligible: true,
          wouldEnable: true,
        });
      },
    });
  },

  restart_app: async (args, context) => {
    const appName = requireString(args, "appName");
    const reason = optionalString(args, "reason");
    assertAllowedApp(appName, context.policy);
    const dryRun = resolveDryRun(args, context.policy);
    assertLiveMutationAllowed(dryRun, context.policy);

    return await withAudit(context, {
      tool: "restart_app",
      appName,
      dryRun,
      run: async () => {
        requireExistingApp(await context.adapters.api.getApp(appName), appName);

        if (dryRun) {
          return ok(`Dry-run: '${appName}' would be restarted.`, {
            wouldRestart: true,
          });
        }

        await context.adapters.api.restartApp({ appName, reason });

        return ok(`Restarted '${appName}'.`, {
          wouldRestart: true,
        });
      },
    });
  },
};

export async function dispatchToolCall(
  name: ToolName,
  args: Record<string, unknown>,
  context: ToolCallContext,
): Promise<ToolResult<unknown>> {
  try {
    return await handlers[name](args, context);
  } catch (error) {
    if (error instanceof ToolExecutionError) {
      return errorResult(error.code, error.message, error.retryable);
    }

    const message = error instanceof Error ? error.message : "Unknown error.";
    return errorResult("CAPROVER_API_FAILED", message, false);
  }
}
