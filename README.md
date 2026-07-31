# MailSphere AI

Enterprise-grade email platform combining Gmail, Outlook, Superhuman, Spark, Front, and Missive capabilities with native AI integration.

## Quick Start

```bash
cp .env.example .env
docker compose up -d
```

- **Web**: http://localhost:3000
- **API**: http://localhost:4000
- **Swagger**: http://localhost:4000/api/docs
- **MailHog**: http://localhost:8025

**Login**: `admin@mailsphere.ai` / `MailSphere123!`

## Development

```bash
./scripts/setup.sh   # One-time setup
pnpm dev             # Start API + Web
```

## Features

- **Email** — IMAP/SMTP sync, Gmail API, Microsoft Graph, threading, compose, send, undo send, schedule send
- **Inbox** — Folders, labels, snooze, archive, batch operations, virtual scrolling
- **Compose** — TipTap rich text editor, attachments, templates, signatures
- **Search** — Elasticsearch full-text + natural language search
- **AI** — Reply, summary, rewrite, translate, categorization, spam detection (OpenAI/Anthropic/Gemini)
- **Contacts** — CRM with email timeline
- **Calendar** — Events with Google/Microsoft sync
- **Tasks** — Kanban board, email-to-task conversion
- **Teams** — Shared mailboxes, delegation, collision detection
- **Admin** — User management, analytics, audit logs, AI usage
- **Auth** — JWT, Google/Microsoft OAuth, WebAuthn passkeys, 2FA TOTP

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TailwindCSS, ShadCN UI, TanStack Query, TipTap |
| Backend | NestJS, Prisma, BullMQ, Socket.io, GraphQL |
| Database | PostgreSQL |
| Search | Elasticsearch |
| Cache/Queue | Redis |
| Storage | S3 (MinIO) |
| AI | OpenAI, Anthropic, Google Gemini |

## Project Structure

```
apps/api/          NestJS backend (REST + GraphQL + WebSocket)
apps/web/          Next.js frontend
packages/database/ Prisma schema (46 tables)
packages/shared/   Shared types & validators
packages/email-protocols/ IMAP/SMTP adapters
docker/            Dockerfiles
k8s/               Kubernetes manifests
docs/              Architecture, API, deployment docs
```

## Documentation

- [System Architecture](docs/architecture/system-architecture.md)
- [API (OpenAPI)](docs/api/openapi.yaml)
- [GraphQL Schema](docs/api/graphql-schema.md)
- [Deployment Guide](docs/deployment/deployment-guide.md)
- [Implementation Plan](docs/implementation-plan.md)

## Scripts

| Command | Description |
|---------|-------------|
| `docker compose up -d` | Start full stack |
| `pnpm dev` | Dev mode (API + Web) |
| `pnpm build` | Build all packages |
| `pnpm test` | Run tests |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:seed` | Seed admin/demo users |

## License

Proprietary. All rights reserved.
