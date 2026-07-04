# KS-JARVIS v0.1 - Architecture

## Concept

One CEO AI (`CEO-001`) manages multiple AI employees. Every AI employee,
including the CEO, is a row of configuration (name, department, role, system
prompt, tools, memory access) executed by a single shared **Agent Core
Engine**. No agent has bespoke code — new employees are added as data, not
as new services.

## Repository layout

```
/frontend    Next.js + TypeScript + Tailwind dashboard
/backend     NestJS + TypeScript API, Prisma ORM, PostgreSQL
/packages    Shared TypeScript types (contract between frontend/backend)
/docs        Architecture and setup documentation
```

## Backend module map

```
src/
  common/          Prisma service/module, global exception filter, logging interceptor
  auth/            Register/login, JWT strategy & guard (auth foundation)
  agents/          Agent CRUD + core agent definitions (CEO-001, MEM-001, FAC-001)
  memory/          MEM-001: saveMemory / getMemory / searchMemory
  tasks/           Task CRUD, status transitions
  reports/         Report creation/listing
  agent-core/      AgentCoreEngine (the shared reasoning loop) + LlmAdapter interface
  ceo/             CEO-001: founder chat, delegation, report generation
  factory/         FAC-001: creates new AI employees from a description
```

### Agent Core Engine

`AgentCoreEngine.run()` is the only place "reasoning" happens:

1. Load the agent's configuration from Postgres (`Agent` row).
2. If the agent has memory access, search MEM-001 for relevant context.
3. Call the active `LlmAdapter` with the system prompt + task + memory context.
4. Persist the `Task` with its result (`COMPLETED` or `FAILED`).
5. Write the outcome back into memory as a `TASK_RESULT` entry.

CEO-001, MEM-001's own reasoning, and FAC-001 all call into this same engine
by agent name/id — none of them have a separate "brain."

### LLM adapter (LLM-API-ready, not faked)

`agent-core/llm/llm-adapter.interface.ts` defines `LlmAdapter`. The only
implementation shipped in v0.1 is `PlaceholderLlmAdapter`, which returns a
clearly-labelled stub response instead of pretending to call a real model. To
enable real reasoning: implement `LlmAdapter` for a provider (e.g. Anthropic),
set the relevant API key in `.env`, and register it in `llm.module.ts`. No
other code changes are required — every agent already depends only on the
`LlmAdapter` interface.

## Database schema (Prisma)

`Organization` → `User`, `Agent`, `Memory`, `Task`, `Report`, `Decision`.
`Agent` → `AgentPrompt` (versioned system prompts), `Memory`, `Task`, `Report`,
`Decision`.

Every agent row has: `id, name, department, role, status, systemPrompt, tools,
memoryAccess, createdAt` as required by the spec.

## Frontend

Next.js App Router, Tailwind, dark mode via `next-themes`. Pages:

- `/login` — register a company (auto-seeds CEO-001/MEM-001/FAC-001) or sign in
- `/dashboard` — company overview: active agents, recent tasks, recent reports
- `/agents` — agent cards + a form that calls FAC-001 to hire a new AI employee
- `/chat` — founder ↔ CEO-001 conversation
- `/memory` — browse/search stored memories

## What v0.1 deliberately does NOT do

- No horizontal scaling, queues, or multi-region concerns.
- No vector database — `searchMemory` uses a simple case-insensitive text
  match. The service interface (`saveMemory/getMemory/searchMemory`) is
  stable, so the implementation can be swapped later without touching callers.
- No real LLM calls — the placeholder adapter makes this explicit rather than
  faking a working integration.
- Only 3 seeded agents (CEO-001, MEM-001, FAC-001), not the full 20-employee
  roster. FAC-001 can create more on demand.
