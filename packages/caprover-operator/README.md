# CapRover Operator MCP

Transport-neutral TypeScript skeleton for a safe CapRover operator MCP server.

## Principles

- dry-run first
- app allowlist
- structured outputs
- secrets stay redacted
- CLI and API side effects stay behind explicit adapters

## What this package contains

- `src/tools/`: tool registry, policy, errors
- `src/handlers/`: typed business logic and dry-run previews
- `src/adapters/`: CLI/API boundary contracts and skeleton adapters
- `src/runtime/`: shell execution, audit logging, and redaction helpers

## What this package does not assume yet

- no specific MCP SDK package
- no hard-coded CapRover CLI flag contract
- no hard-coded CapRover HTTP endpoint contract

That is intentional. The skeleton is meant to let you lock business behavior before binding it to external details.
