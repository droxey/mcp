import type {
  ApiAdapter,
  AppState,
  CreateAppInput,
  DeploymentInfo,
  DomainInfo,
  EnableHttpsInput,
  MutationReceipt,
  RestartAppInput,
  ScaleAppInput,
  SetDomainsInput,
  SetEnvInput,
} from "./types.js";
import { ToolExecutionError, ERROR_CODES } from "../tools/errors.js";

export interface HttpClient {
  request<TResponse>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown,
  ): Promise<TResponse>;
}

export interface CaproverApiRouteBuilder {
  listApps(): string;
  getApp(appName: string): string;
  getDomains(appName: string): string;
  getDeploymentHistory(appName: string, limit: number): string;
  createApp(): string;
  setEnv(appName: string): string;
  scaleApp(appName: string): string;
  setDomains(appName: string): string;
  enableHttps(appName: string, domain: string): string;
  restartApp(appName: string): string;
}

export class HttpCaproverApiAdapter implements ApiAdapter {
  public constructor(
    private readonly client: HttpClient,
    private readonly routes: CaproverApiRouteBuilder,
  ) {}

  public async listApps(_namePrefix?: string): Promise<AppState[]> {
    void this.client;
    void this.routes;
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind listApps() to confirmed CapRover API routes.",
    );
  }

  public async getApp(_appName: string): Promise<AppState | null> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind getApp() to confirmed CapRover API routes.",
    );
  }

  public async getDomains(_appName: string): Promise<DomainInfo[]> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind getDomains() to confirmed CapRover API routes.",
    );
  }

  public async getDeploymentHistory(_appName: string, _limit: number): Promise<DeploymentInfo[]> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind getDeploymentHistory() to confirmed CapRover API routes.",
    );
  }

  public async createApp(_input: CreateAppInput): Promise<MutationReceipt> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind createApp() to confirmed CapRover API routes.",
    );
  }

  public async setEnv(_input: SetEnvInput): Promise<MutationReceipt> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind setEnv() to confirmed CapRover API routes.",
    );
  }

  public async scaleApp(_input: ScaleAppInput): Promise<MutationReceipt> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind scaleApp() to confirmed CapRover API routes.",
    );
  }

  public async setDomains(_input: SetDomainsInput): Promise<MutationReceipt> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind setDomains() to confirmed CapRover API routes.",
    );
  }

  public async enableHttps(_input: EnableHttpsInput): Promise<MutationReceipt & { eligible: boolean }> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind enableHttps() to confirmed CapRover API routes.",
    );
  }

  public async restartApp(_input: RestartAppInput): Promise<MutationReceipt> {
    throw new ToolExecutionError(
      ERROR_CODES.NOT_IMPLEMENTED,
      "TODO: bind restartApp() to confirmed CapRover API routes.",
    );
  }
}
