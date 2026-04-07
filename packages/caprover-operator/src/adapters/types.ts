export interface ServerStatus {
  serverUrl: string;
  captainVersion: string;
  healthy: boolean;
  nodeCount: number;
  notes: string[];
}

export interface DeploymentInfo {
  source: "image" | "tar" | "git" | "unknown";
  ref: string;
  time: string;
  status?: "success" | "failed" | "unknown";
}

export interface DomainInfo {
  domain: string;
  https: boolean;
}

export interface AppState {
  name: string;
  imageName: string;
  hasPersistentData: boolean;
  instanceCount: number;
  domains: string[];
  envKeys: string[];
  volumes: string[];
  status: "running" | "stopped" | "unknown";
  lastDeployment: DeploymentInfo;
}

export interface AppLogResult {
  appName: string;
  lines: string[];
  truncated: boolean;
}

export interface CreateAppInput {
  appName: string;
  hasPersistentData: boolean;
  description?: string;
}

export interface SetEnvInput {
  appName: string;
  set: Record<string, string>;
  unset: string[];
}

export interface DeployImageInput {
  appName: string;
  image: string;
}

export interface ScaleAppInput {
  appName: string;
  instanceCount: number;
}

export interface SetDomainsInput {
  appName: string;
  domainsToAdd: string[];
  domainsToRemove: string[];
}

export interface EnableHttpsInput {
  appName: string;
  domain: string;
}

export interface RestartAppInput {
  appName: string;
  reason?: string;
}

export interface MutationReceipt {
  changed: boolean;
  notes: string[];
}

export interface CliAdapter {
  getStatus(): Promise<ServerStatus>;
  getAppLogs(appName: string, lines: number): Promise<AppLogResult>;
  deployImage(input: DeployImageInput): Promise<MutationReceipt>;
}

export interface ApiAdapter {
  listApps(namePrefix?: string): Promise<AppState[]>;
  getApp(appName: string): Promise<AppState | null>;
  getDomains(appName: string): Promise<DomainInfo[]>;
  getDeploymentHistory(appName: string, limit: number): Promise<DeploymentInfo[]>;
  createApp(input: CreateAppInput): Promise<MutationReceipt>;
  setEnv(input: SetEnvInput): Promise<MutationReceipt>;
  scaleApp(input: ScaleAppInput): Promise<MutationReceipt>;
  setDomains(input: SetDomainsInput): Promise<MutationReceipt>;
  enableHttps(input: EnableHttpsInput): Promise<MutationReceipt & { eligible: boolean }>;
  restartApp(input: RestartAppInput): Promise<MutationReceipt>;
}

export interface AdapterSet {
  cli: CliAdapter;
  api: ApiAdapter;
}
