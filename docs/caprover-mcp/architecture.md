# CapRover Operator MCP Architecture

## Goal

Add a safe operator-facing CapRover MCP package into this monorepo.

## Repository shape

- shared monorepo scaffolding at the root
- MCP-specific planning docs under `docs/`
- each MCP server isolated in its own package under `packages/`

## Safety model

### Defaults
- reads are broadly allowed
- writes default to `dryRun: true`
- app names are allowlisted
- env values are never returned by read surfaces
- logs are bounded and redacted
- every write is audit logged

### Non-goals for v1
- no raw shell execution tool
- no raw CapRover API passthrough
- no delete operations
- no secret readback tool
- no cluster-wide wildcard mutations

## Adapter boundary

### CLI adapter
Use for:
- deploy image flows
- commands best expressed as shell invocations
- scenarios where an operator would normally run a CLI action directly

### API adapter
Use for:
- app create
- env mutation
- scaling
- domain changes
- HTTPS enablement
- restart operations
- app metadata reads that need structured results

The handler layer owns business rules. Adapters only translate typed intent into external side effects.

## Runtime layers

### `handlers/`
Pure business flow, validation, dry-run previews, and response shaping.

### `adapters/`
Thin boundary to CapRover CLI and CapRover API.

### `runtime/`
Shell execution, audit logging, and redaction helpers.

### `tools/`
Registry, policy, and error vocabulary shared across handlers.

## Dry-run contract

Every mutating tool must:
1. read current state
2. compute the delta
3. return a no-op when nothing changes
4. avoid side effects when `dryRun` is true
5. emit a structured preview that mirrors the eventual live result shape

## MCP bootstrap stance

This commit intentionally stops short of wiring the official MCP SDK. The handler surface is transport-neutral so you can:
- plug it into the MCP SDK later
- test the business logic directly
- swap command builders or HTTP clients without rewriting tool behavior
