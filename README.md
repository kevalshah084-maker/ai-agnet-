# KS-JARVIS v0.1

**AI Workforce Operating System** — one CEO AI manages multiple AI employees.

Founder: Keval Shah

This is the MVP foundation for KS-JARVIS: a dashboard, a shared Agent Core
Engine, three seeded AI employees (CEO-001, MEM-001, FAC-001), and a basic
task system. It is built to evolve into the full multi-employee architecture
without a rewrite — see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Stack

- **Frontend**: Next.js, TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeScript
- **Database**: PostgreSQL via Prisma
- **AI**: LLM-API-ready `LlmAdapter` interface (placeholder implementation
  until a provider key is added)

## Structure

```
/frontend    Next.js dashboard (dashboard, agents, chat, memory, login)
/backend     NestJS API: auth, agents, memory, tasks, reports, agent-core, ceo, factory
/packages    Shared TypeScript types
/docs        Architecture & setup docs
```

## Quick start

See [`docs/SETUP.md`](docs/SETUP.md) for full instructions:

```bash
cd backend && cp .env.example .env && npm install && npm run prisma:migrate && npm run start:dev
cd frontend && cp .env.example .env && npm install && npm run dev
```

Then open http://localhost:3000, create a company, and chat with CEO-001.

## What's in v0.1

1. **User Dashboard** — company overview, agents, tasks, reports
2. **Agent Core Engine** — one reusable engine every AI employee runs on
3. **CEO-001** — receives founder requests, creates tasks, delegates, reports
4. **MEM-001** — `saveMemory` / `getMemory` / `searchMemory`
5. **FAC-001** — creates new AI employees from a plain-language description
6. **Basic Task System** — tasks are created, run, and their results stored

Not in v0.1 on purpose: the full 20-employee roster, vector search, and any
real LLM integration (a placeholder adapter stands in until an API key is
wired up). See `docs/ARCHITECTURE.md` for what's deliberately deferred.
