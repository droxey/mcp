declare module "node:child_process" {
  export interface ChildProcessWithoutNullStreams {
    stdout: { on(event: "data", listener: (chunk: unknown) => void): void };
    stderr: { on(event: "data", listener: (chunk: unknown) => void): void };
    on(event: "error", listener: (error: Error) => void): void;
    on(event: "close", listener: (code: number | null) => void): void;
  }

  export function spawn(
    file: string,
    args?: readonly string[],
    options?: {
      cwd?: string;
      env?: Record<string, string | undefined>;
      stdio?: ["ignore", "pipe", "pipe"];
    },
  ): ChildProcessWithoutNullStreams;
}

declare module "node:fs/promises" {
  export function mkdir(path: string, options?: { recursive?: boolean }): Promise<void>;
  export function appendFile(path: string, data: string, encoding?: string): Promise<void>;
}

declare module "node:path" {
  export function dirname(path: string): string;
}

declare const process: {
  env: Record<string, string | undefined>;
};
