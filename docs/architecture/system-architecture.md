# MailSphere AI – System Architecture

## Executive Summary

MailSphere AI is an enterprise-grade email platform combining Gmail, Outlook, Superhuman, Spark, Front, and Missive capabilities with native AI integration. The system is designed as a **multi-tenant SaaS** platform capable of serving millions of users with horizontal scalability.

## Architecture Style

- **Monorepo** (pnpm workspaces + Turborepo)
- **Microservices-ready modular monolith** (NestJS modules with clear boundaries)
- **Event-driven** background processing (BullMQ + Redis)
- **CQRS-lite** for read-heavy email operations (PostgreSQL + Elasticsearch)
- **API-first** (REST + GraphQL)

## High-Level Architecture

```mermaid
flowchart TB
    subgraph Clients
        WEB[Next.js Web App]
        MOBILE[Future Mobile Apps]
    end

    subgraph Gateway
        NGINX[Nginx Reverse Proxy]
        WS[WebSocket Gateway]
    end

    subgraph API["NestJS API Server"]
        AUTH[Auth Module]
        EMAIL[Email Module]
        SEARCH[Search Module]
        AI[AI Module]
        ADMIN[Admin Module]
        TEAM[Team Module]
    end

    subgraph Workers["Background Workers"]
        SYNC[Email Sync Worker]
        SEND[Outbound Send Worker]
        RULES[Rules Engine Worker]
        AI_W[AI Processing Worker]
        INDEX[Search Indexer]
    end

    subgraph Data
        PG[(PostgreSQL)]
        REDIS[(Redis)]
        ES[(Elasticsearch)]
        S3[(S3 Storage)]
    end

    subgraph External
        GMAIL[Gmail API]
        MSGRAPH[Microsoft Graph]
        IMAP_S[IMAP/SMTP Servers]
        OPENAI[OpenAI]
        ANTHROPIC[Anthropic]
        GEMINI[Google Gemini]
    end

    WEB --> NGINX
    NGINX --> API
    WEB <--> WS
    WS --> API

    API --> PG
    API --> REDIS
    API --> ES
    API --> S3

    Workers --> PG
    Workers --> REDIS
    Workers --> ES
    Workers --> S3

    SYNC --> GMAIL
    SYNC --> MSGRAPH
    SYNC --> IMAP_S
    SEND --> IMAP_S
    AI --> OPENAI
    AI --> ANTHROPIC
    AI --> GEMINI
```

## Component Responsibilities

### Frontend (`apps/web`)

| Layer | Technology | Responsibility |
|-------|-----------|----------------|
| Framework | Next.js 15 (App Router) | SSR, routing, API routes for BFF patterns |
| UI | ShadCN UI + TailwindCSS | Component library, theming |
| State | TanStack Query + Zustand | Server state + client UI state |
| Forms | React Hook Form + Zod | Validation, composer forms |
| Animation | Framer Motion | Transitions, micro-interactions |
| Realtime | Socket.io client | Live inbox updates, collision detection |

### Backend (`apps/api`)

| Module | Responsibility |
|--------|---------------|
| `auth` | OAuth, JWT, passkeys, 2FA, session management |
| `users` | Profile, settings, preferences |
| `emails` | CRUD, threading, compose, send, schedule |
| `sync` | IMAP/SMTP/POP3/Gmail/Graph sync orchestration |
| `folders` | Folder management, counts |
| `labels` | Label CRUD, auto-labeling |
| `search` | Elasticsearch queries, NL search |
| `contacts` | CRM contacts, timeline |
| `calendar` | Events, sync, meeting rooms |
| `tasks` | Task management, kanban |
| `ai` | All AI features, provider abstraction |
| `rules` | Rule engine evaluation |
| `teams` | Shared mailboxes, delegation, collision |
| `notifications` | Multi-channel notification dispatch |
| `admin` | Org admin, analytics, quotas |
| `storage` | S3 attachment management |
| `queue` | BullMQ job producers |
| `websocket` | Realtime event gateway |

### Shared Packages

| Package | Purpose |
|---------|---------|
| `@mailsphere/database` | Prisma client, schema, migrations |
| `@mailsphere/shared` | Types, constants, Zod schemas, utilities |
| `@mailsphere/email-protocols` | IMAP/SMTP/POP3/Gmail/Graph adapters |

## Data Flow

### Inbound Email Sync

```mermaid
sequenceDiagram
    participant Cron as Sync Scheduler
    participant Worker as Sync Worker
    participant Provider as Email Provider
    participant DB as PostgreSQL
    participant ES as Elasticsearch
    participant WS as WebSocket
    participant Rules as Rules Engine

    Cron->>Worker: Enqueue sync job
    Worker->>Provider: Fetch new messages (IMAP/API)
    Provider-->>Worker: Raw emails
    Worker->>Worker: Parse MIME, extract attachments
    Worker->>DB: Upsert threads & messages
    Worker->>S3: Store attachments
    Worker->>ES: Index for search
    Worker->>Rules: Evaluate rules
    Rules->>DB: Apply actions (move, label, forward)
    Worker->>WS: Push realtime update
    WS-->>Client: New email notification
```

### Outbound Email Send

```mermaid
sequenceDiagram
    participant User as User
    participant API as API Server
    participant DB as PostgreSQL
    participant Queue as BullMQ
    participant Worker as Send Worker
    participant SMTP as SMTP/Provider

    User->>API: Compose & send
    API->>DB: Save draft → queued message
    API->>Queue: Enqueue send job
    API-->>User: 202 Accepted + undo token
    Queue->>Worker: Process send job
    Worker->>SMTP: Deliver email
    SMTP-->>Worker: Delivery confirmation
    Worker->>DB: Update status → SENT
    Worker->>WS: Push sent confirmation
```

## Security Architecture

| Layer | Mechanism |
|-------|-----------|
| Transport | HTTPS/TLS 1.3 everywhere |
| Authentication | JWT (access 15m) + refresh tokens (7d, rotation) |
| Authorization | RBAC with organization-scoped roles |
| Input validation | Zod schemas on all endpoints |
| SQL injection | Prisma parameterized queries |
| XSS | CSP headers, DOMPurify on HTML email render |
| CSRF | Double-submit cookie + SameSite=Strict |
| Rate limiting | Redis sliding window per IP/user |
| Encryption at rest | AES-256 for stored credentials |
| Audit | Immutable audit log for all sensitive actions |

## Scalability Strategy

| Concern | Strategy |
|---------|----------|
| API horizontal scaling | Stateless NestJS instances behind load balancer |
| Email sync | Per-account job queues, worker pool auto-scaling |
| Search | Elasticsearch cluster with index-per-organization sharding |
| Attachments | S3 with CDN, presigned URLs |
| Realtime | Redis pub/sub for WebSocket fan-out |
| Database | Read replicas, connection pooling (PgBouncer) |
| Caching | Redis for session, folder counts, hot threads |

## Deployment Topology

```mermaid
flowchart LR
    subgraph K8s Cluster
        INGRESS[Ingress Controller]
        API_POD[API Pods x N]
        WEB_POD[Web Pods x N]
        WORKER_POD[Worker Pods x N]
        WS_POD[WebSocket Pods x N]
    end

    subgraph Managed Services
        RDS[(PostgreSQL RDS)]
        ELASTICACHE[(Redis ElastiCache)]
        OPENSEARCH[(OpenSearch)]
        S3_BUCKET[(S3)]
    end

    INGRESS --> API_POD
    INGRESS --> WEB_POD
    INGRESS --> WS_POD
    API_POD --> RDS
    API_POD --> ELASTICACHE
    WORKER_POD --> RDS
    WORKER_POD --> ELASTICACHE
    API_POD --> OPENSEARCH
    API_POD --> S3_BUCKET
```

## Technology Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Monorepo vs polyrepo | Monorepo | Shared types, atomic changes, single CI |
| NestJS vs Express | NestJS | Enterprise patterns, DI, modular architecture |
| Prisma vs TypeORM | Prisma | Type-safe queries, excellent migration tooling |
| Elasticsearch vs PostgreSQL FTS | Elasticsearch | NL search, faceted filtering at scale |
| BullMQ vs RabbitMQ | BullMQ | Redis-native, simpler ops, sufficient for email workloads |
| Next.js App Router | App Router | RSC, streaming, modern React patterns |

## Module Dependency Graph

```mermaid
flowchart TD
    SHARED[@mailsphere/shared]
    DB[@mailsphere/database]
    PROTO[@mailsphere/email-protocols]

    API[apps/api]
    WEB[apps/web]

    DB --> SHARED
    PROTO --> SHARED
    API --> DB
    API --> SHARED
    API --> PROTO
    WEB --> SHARED
```

## Next Steps

See [Implementation Plan](../implementation-plan.md) for phased delivery schedule.
