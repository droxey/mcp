import { mkdir, appendFile } from "node:fs/promises";
import { dirname } from "node:path";

export interface AuditRecord {
  time: string;
  tool: string;
  appName?: string;
  dryRun: boolean;
  result: "success" | "error";
  notes?: string[];
}

export interface AuditLogger {
  write(record: AuditRecord): Promise<void>;
}

export class NdjsonAuditLogger implements AuditLogger {
  public constructor(private readonly path: string) {}

  public async write(record: AuditRecord): Promise<void> {
    await mkdir(dirname(this.path), { recursive: true });
    await appendFile(this.path, `${JSON.stringify(record)}\n`, "utf8");
  }
}
