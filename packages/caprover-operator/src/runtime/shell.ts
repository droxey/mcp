import { spawn } from "node:child_process";

export interface ShellResult {
  command: string[];
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface ShellRunner {
  run(command: string[], options?: { cwd?: string; env?: Record<string, string> }): Promise<ShellResult>;
}

export class NodeShellRunner implements ShellRunner {
  public async run(
    command: string[],
    options: { cwd?: string; env?: Record<string, string> } = {},
  ): Promise<ShellResult> {
    const [file, ...args] = command;
    if (!file) {
      throw new Error("Shell command cannot be empty.");
    }

    return await new Promise<ShellResult>((resolve, reject) => {
      const child = spawn(file, args, {
        cwd: options.cwd,
        env: {
          ...process.env,
          ...options.env,
        },
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (chunk) => {
        stdout += String(chunk);
      });

      child.stderr.on("data", (chunk) => {
        stderr += String(chunk);
      });

      child.on("error", reject);
      child.on("close", (exitCode) => {
        resolve({
          command,
          stdout,
          stderr,
          exitCode: exitCode ?? 1,
        });
      });
    });
  }
}
