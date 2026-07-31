# AGENTS.md

Guidance for AI agents and developers working in the **MailSphere AI** repository.

## Project

MailSphere AI is an enterprise-grade email platform (Gmail/Outlook/Superhuman-class) with native AI capabilities. It is built as a pnpm monorepo with NestJS backend and Next.js frontend.

## Current Status

**Phase 0 complete** — Architecture, database schema, API contracts, and UI wireframes are defined. Application code begins in Phase 1.

See `docs/implementation-plan.md` for the full phased schedule. **Do not skip phases.**

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js (App Router), React, TypeScript, TailwindCSS, ShadCN UI, TanStack Query |
| Backend | NestJS, TypeScript, Prisma |
| Database | PostgreSQL |
| Search | Elasticsearch |
| Cache/Queue | Redis, BullMQ |
| Storage | S3-compatible |
| AI | OpenAI, Anthropic, Google Gemini |

## Monorepo Structure

```
apps/api/          — NestJS backend
apps/web/          — Next.js frontend
packages/database/ — Prisma schema & client
packages/shared/   — Shared types, validators, constants
packages/email-protocols/ — IMAP/SMTP/Gmail/Graph adapters
```

## Development Commands

> Available after Phase 1 implementation:

```bash
pnpm install          # Install dependencies
docker compose up -d  # Start infrastructure (PostgreSQL, Redis, ES, MinIO)
pnpm dev              # Start API + Web in dev mode
pnpm db:migrate       # Run Prisma migrations
pnpm db:seed          # Seed system data
pnpm test             # Run unit tests
pnpm test:e2e         # Run Playwright e2e tests
pnpm lint             # Lint all packages
pnpm build            # Build all packages
```

## Cursor Cloud specific instructions

### Environment

The cloud VM provides: Git, Node.js v22 (nvm), pnpm/npm/yarn, Python 3.12, GitHub CLI.

### Services (after Phase 1)

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Primary database |
| Redis | 6379 | Cache + BullMQ queues |
| Elasticsearch | 9200 | Email search index |
| MinIO | 9000 | S3-compatible attachment storage |
| API | 4000 | NestJS backend |
| Web | 3000 | Next.js frontend |

Start all infrastructure with `docker compose up -d` from the repo root.

### VM update script

After Phase 1 lands, the update script should be:

```
pnpm install
pnpm db:generate
```

### Gotchas

- This is a pnpm monorepo — always use `pnpm`, not `npm install` at the root.
- Prisma client must be generated (`pnpm db:generate`) after schema changes before building API.
- The `.env` file is required — copy from `.env.example` and fill in secrets.
- OAuth and AI features require API keys in `.env` (Google, Microsoft, OpenAI, etc.).
- Email sync workers run as separate BullMQ consumers — they start with the API in dev mode.
- Do not use mock data, fake APIs, or placeholder implementations — all code must be production-ready.
- Follow the phased implementation plan — complete and verify each phase before proceeding.

### Key documentation

- Architecture: `docs/architecture/system-architecture.md`
- Database schema: `packages/database/prisma/schema.prisma`
- REST API: `docs/api/openapi.yaml`
- GraphQL: `docs/api/graphql-schema.md`
- UI wireframes: `docs/ui/wireframes.md`
- Implementation plan: `docs/implementation-plan.md`
