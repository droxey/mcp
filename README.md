# mcp

Custom MCP servers in a small monorepo.

## Layout

```text
.
├── docs/
│   └── caprover-mcp/
│       ├── architecture.md
│       └── implementation-plan.md
├── packages/
│   └── caprover-operator/
│       ├── README.md
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── adapters/
│           ├── handlers/
│           ├── runtime/
│           ├── tools/
│           ├── index.ts
│           ├── shims-node.d.ts
│           └── types.ts
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Current packages

| Package | Purpose |
| --- | --- |
| `packages/caprover-operator` | safe CapRover operator MCP skeleton with dry-run-first handlers |

## Notes

- this repo is structured for multiple MCP servers
- the first package is transport-neutral on purpose
- live mutation behavior stays disabled by default until real adapter bindings are verified

See `docs/caprover-mcp/` for the architecture and rollout plan.
