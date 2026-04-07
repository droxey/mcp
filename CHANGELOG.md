# Changelog

## 2026-04-07

### Added
- monorepo scaffolding for custom MCP servers
- `packages/caprover-operator/`: safe CapRover operator MCP skeleton
- `docs/caprover-mcp/architecture.md`
- `docs/caprover-mcp/implementation-plan.md`

### Included in the CapRover package
- tool registry with input/output schemas and safety annotations
- typed handlers with dry-run behavior
- CLI and API adapter boundaries
- audit logging and redaction helpers
- policy and normalized error model

### Not implemented yet
- official MCP SDK transport binding
- concrete CapRover CLI parsing for your installed version
- concrete CapRover HTTP route bindings
- tests and CI wiring
