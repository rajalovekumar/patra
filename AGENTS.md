# AGENTS.md

Guidance for AI agents and developers working in the **MailSphere AI** repository.

## Project

MailSphere AI is an enterprise-grade email platform with native AI capabilities. pnpm monorepo with NestJS backend and Next.js frontend.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), React 19, TailwindCSS, ShadCN UI, TanStack Query, TipTap |
| Backend | NestJS 10, Prisma, BullMQ, Socket.io, GraphQL |
| Database | PostgreSQL |
| Search | Elasticsearch |
| Cache/Queue | Redis, BullMQ |
| Storage | S3-compatible (MinIO locally) |
| AI | OpenAI, Anthropic, Google Gemini |

## Monorepo Structure

```
apps/api/                 — NestJS backend (REST + GraphQL + WebSocket)
apps/web/                 — Next.js frontend
packages/database/        — Prisma schema & client (46 tables)
packages/shared/          — Shared types, Zod validators, constants
packages/email-protocols/ — IMAP/SMTP adapters
```

## Development Commands

```bash
pnpm install              # Install dependencies
docker compose up -d      # Start infrastructure
pnpm db:generate          # Generate Prisma client
pnpm db:push              # Apply schema to database
pnpm db:seed              # Seed admin/demo users
pnpm dev                  # Start API (4000) + Web (3000)
pnpm build                # Build all packages
pnpm test                 # Run tests
pnpm lint                 # Lint all packages
```

## Cursor Cloud specific instructions

### Services

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Primary database |
| Redis | 6379 | Cache + BullMQ queues |
| Elasticsearch | 9200 | Email search index |
| MinIO | 9000 | S3-compatible attachment storage |
| MailHog | 1025/8025 | Dev SMTP + web UI |
| API | 4000 | NestJS backend |
| Web | 3000 | Next.js frontend |

Start infrastructure: `docker compose up -d postgres redis elasticsearch minio mailhog`

For full stack including API/Web: `docker compose up -d`

### VM update script

```
pnpm install
pnpm db:generate
```

### Default login

- `admin@mailsphere.ai` / `MailSphere123!`
- `demo@mailsphere.ai` / `Demo1234!`

### Gotchas

- Always use `pnpm`, not `npm install` at the root.
- Run `pnpm db:generate` after any Prisma schema change before building API.
- Copy `.env.example` to `.env` before starting services.
- OAuth and AI features need API keys in `.env` (optional for core email).
- API Swagger docs at `http://localhost:4000/api/docs`.
- BullMQ workers start with the API process in dev mode.
- Do not use mock data or placeholder implementations.

### Key documentation

- Architecture: `docs/architecture/system-architecture.md`
- Database: `packages/database/prisma/schema.prisma`
- REST API: `docs/api/openapi.yaml`
- Deployment: `docs/deployment/deployment-guide.md`
