import type {
  AppLogResult,
  CliAdapter,
  DeployImageInput,
  MutationReceipt,
  ServerStatus,
} from "./types.js";
import { ToolExecutionError, ERROR_CODES } from "../tools/errors.js";
import type { ShellRunner } from "../runtime/shell.js";

export interface CaproverCliCommandBuilder {
  buildStatusCommand(): string[];
  buildAppLogsCommand(appName: string, lines: number): string[];
  buildDeployImageCommand(input: DeployImageInput): string[];
}

export class CaproverCliAdapter implements CliAdapter {
  public constructor(
    private readonly shell: ShellRunner,
    private readonly commandBuilder: CaproverCliCommandBuilder,
  ) {}

  public async getStatus(): Promise<ServerStatus> {
    const command = this.commandBuilder.buildStatusCommand();
    const result = await this.shell.run(command);

    if (result.exitCode !== 0) {
      throw new ToolExecutionError(
        ERROR_CODES.CAPROVER_CLI_FAILED,
        `CapRover CLI status command failed: ${result.stderr || result.stdout}`,
        true,
      );
    }

    return {
      serverUrl: "",
      captainVersion: "",
      healthy: true,
      nodeCount: 0,
      notes: [
        "TODO: parse the confirmed CLI output for your installed CapRover CLI version.",
      ],
    };
  }

  public async getAppLogs(appName: string, lines: number): Promise<AppLogResult> {
    const command = this.commandBuilder.buildAppLogsCommand(appName, lines);
    const result = await this.shell.run(command);

    if (result.exitCode !== 0) {
      throw new ToolExecutionError(
        ERROR_CODES.CAPROVER_CLI_FAILED,
        `CapRover CLI log command failed: ${result.stderr || result.stdout}`,
        true,
      );
    }

    return {
      appName,
      lines: result.stdout.split(/\r?\n/).filter(Boolean),
      truncated: false,
    };
  }

  public async deployImage(input: DeployImageInput): Promise<MutationReceipt> {
    const command = this.commandBuilder.buildDeployImageCommand(input);
    const result = await this.shell.run(command);

    if (result.exitCode !== 0) {
      throw new ToolExecutionError(
        ERROR_CODES.CAPROVER_CLI_FAILED,
        `CapRover CLI deploy command failed: ${result.stderr || result.stdout}`,
        true,
      );
    }

    return {
      changed: true,
      notes: ["CapRover CLI deploy command completed."],
    };
  }
}
