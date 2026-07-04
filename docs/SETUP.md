# Setup

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ (local install or Docker)

## 1. Database

Create a database and note its connection string, e.g.:

```
createdb ks_jarvis
```

## 2. Backend

```bash
cd backend
cp .env.example .env      # set DATABASE_URL, JWT_SECRET
npm install
npm run prisma:migrate    # creates tables
npm run prisma:seed       # optional: demo org + founder@ks-jarvis.dev / password123
npm run start:dev         # http://localhost:4000
```

## 3. Frontend

```bash
cd frontend
cp .env.example .env      # NEXT_PUBLIC_API_URL should point at the backend
npm install
npm run dev                # http://localhost:3000
```

## 4. Enabling a real LLM

By default `LLM_PROVIDER=placeholder` in `backend/.env`, so agents respond
with a clearly-labelled stub instead of real reasoning. To wire up a real
model:

1. Implement `LlmAdapter` (see `backend/src/agent-core/llm/llm-adapter.interface.ts`)
   for your provider.
2. Set the provider's API key in `backend/.env` (e.g. `ANTHROPIC_API_KEY`).
3. Register your adapter in `backend/src/agent-core/llm/llm.module.ts`.

No other backend code needs to change — every agent talks to `LlmAdapter`,
never to a specific provider.

## Login

Register a company from `/login` (this seeds `CEO-001`, `MEM-001`, and
`FAC-001` for the new organization automatically), or use the seeded demo
account above.
