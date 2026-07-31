# MailSphere AI

Enterprise-grade email platform combining the best of Gmail, Outlook, Superhuman, Spark, Front, and Missive — with powerful native AI capabilities.

## Status

**Phase 0: Architecture & Design** — Complete

The project is in active development. See [Implementation Plan](docs/implementation-plan.md) for the phased delivery schedule.

## Features (Planned)

- **Email** — IMAP/SMTP/POP3, Gmail API, Microsoft Graph API sync
- **Inbox** — Threading, folders, labels, snooze, archive, batch operations
- **Compose** — Rich text editor, attachments, templates, signatures, schedule send, undo send
- **Search** — Full-text and natural language search powered by Elasticsearch
- **AI** — Reply, summary, rewrite, translate, categorization, spam detection, and 12 more features
- **Contacts** — CRM-style contact management with email timeline
- **Calendar** — Events, Google/Microsoft sync, meeting rooms
- **Tasks** — Kanban board, email-to-task conversion
- **Teams** — Shared mailboxes, delegation, collision detection, internal notes
- **Admin** — User management, analytics, audit logs, AI usage tracking

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js, React, TypeScript, TailwindCSS, ShadCN UI |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL + Prisma ORM |
| Search | Elasticsearch |
| Cache / Queue | Redis + BullMQ |
| Storage | S3-compatible (MinIO locally) |
| Realtime | WebSockets (Socket.io) |
| AI | OpenAI, Anthropic, Google Gemini |
| Auth | JWT, OAuth (Google/Microsoft), WebAuthn Passkeys, 2FA |
| Deployment | Docker Compose, Kubernetes |

## Project Structure

```
mailsphere-ai/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   ├── database/     # Prisma schema & client
│   ├── shared/       # Shared types & utilities
│   └── email-protocols/  # IMAP/SMTP/Gmail/Graph adapters
├── docker/           # Docker configurations
├── k8s/              # Kubernetes manifests
├── docs/             # Architecture, API, UI documentation
└── scripts/          # Setup & utility scripts
```

## Documentation

| Document | Description |
|----------|-------------|
| [System Architecture](docs/architecture/system-architecture.md) | High-level architecture, data flows, security |
| [Folder Structure](docs/architecture/folder-structure.md) | Complete project directory layout |
| [ER Diagram](docs/diagrams/er-diagram.md) | Database entity relationships (46 tables) |
| [REST API](docs/api/openapi.yaml) | OpenAPI 3.1 specification (50+ endpoints) |
| [GraphQL Schema](docs/api/graphql-schema.md) | GraphQL queries, mutations, subscriptions |
| [UI Wireframes](docs/ui/wireframes.md) | Screen layouts for all major views |
| [Design System](docs/ui/design-system.md) | Colors, typography, components, shortcuts |
| [Implementation Plan](docs/implementation-plan.md) | Phased delivery schedule |

## Getting Started

> Phase 1 will add Docker Compose and development setup instructions.
> The full stack will be startable with `docker compose up`.

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose

### Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration
```

## Development Phases

| Phase | Status | Description |
|-------|--------|-------------|
| 0 | ✅ Complete | Architecture, schema, API contracts, wireframes |
| 1 | Pending | Auth, infrastructure, Docker setup |
| 2 | Pending | Email sync, inbox, compose, send |
| 3 | Pending | Search, labels, rules, contacts, calendar, tasks |
| 4 | Pending | AI features, teams, notifications, admin |
| 5 | Pending | Testing, security, performance, deployment |

## License

Proprietary. All rights reserved.
