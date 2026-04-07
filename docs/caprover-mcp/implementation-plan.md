# CapRover Operator MCP Implementation Plan

## Current status

This repo now contains the typed skeleton and planning docs. The missing work is mostly integration work.

## Phase 1: confirm external contracts
- verify the exact CapRover CLI commands for the server version you run
- verify the exact CapRover API endpoints you want to rely on
- decide auth/session handling strategy for CLI and HTTP layers
- lock the allowlist and audit log location

## Phase 2: implement read path first
- `caprover_status`
- `list_apps`
- `get_app`
- `get_domains`
- `deployment_history`
- `get_app_logs`

Success criteria:
- every read tool returns structured content
- no secrets leak in env or logs
- no write path is needed to validate the basics

## Phase 3: implement dry-run mutation previews
- `create_app`
- `set_env`
- `deploy_image`
- `scale_app`
- `set_domain`
- `enable_https`
- `restart_app`

Success criteria:
- every mutating handler can compute a preview without side effects
- no-op mutations return success with `wouldChange: false` or equivalent

## Phase 4: enable live mutations
- add explicit runtime switch for live writes
- add operator approval flow if desired
- make audit logging mandatory
- test every tool against a staging CapRover instance first

## Phase 5: wire real MCP transport
- add the official MCP server bootstrap
- expose the registry through `tools/list`
- route `tools/call` into the handler dispatcher
- add smoke tests for the transport binding

## Guardrails to keep
- dry-run first
- allowlisted apps only
- no raw destructive tool in v1
- no secret readback
