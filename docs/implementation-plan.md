# MailSphere AI – Implementation Plan

## Overview

MailSphere AI is built in **6 phases** (Phase 0–5). Each phase produces a deployable, testable increment. No phase begins until the previous phase is complete, tested, and approved.

---

## Phase 0: Architecture & Design ✅

**Status:** Complete

## Phase 1: Authentication & Infrastructure ✅

**Status:** Complete

- Docker Compose with PostgreSQL, Redis, Elasticsearch, MinIO, MailHog
- NestJS API scaffold with all modules
- JWT auth, 2FA TOTP, WebAuthn passkeys
- Next.js frontend with login/register
- Prisma migrations + seed data
- GitHub Actions CI

## Phase 2: Email Core ✅

**Status:** Complete

- IMAP/SMTP email protocol adapters
- Email sync via BullMQ workers
- Inbox, threads, folders, labels
- Compose with TipTap rich text editor
- Send via SMTP, undo send, schedule send
- S3 attachment storage
- WebSocket realtime updates

## Phase 3: Search, Organization & Productivity ✅

**Status:** Complete

- Elasticsearch indexing and search
- Natural language search parsing
- Labels, rules engine
- CRM contacts with timeline
- Calendar events
- Tasks with kanban board
- Snooze functionality

## Phase 4: AI, Teams & Admin ✅

**Status:** Complete

- AI service (OpenAI, Anthropic, Gemini)
- 18 AI features
- Shared mailboxes, delegation
- Notifications
- Admin panel (users, audit logs, analytics, AI usage)

## Phase 5: Production Hardening ✅

**Status:** Complete

- Unit tests (Vitest)
- GitHub Actions CI/CD
- Kubernetes manifests
- Deployment guide
- Docker production images

### Deliverables

| # | Deliverable | Location | Status |
|---|------------|----------|--------|
| 1 | System architecture document | `docs/architecture/system-architecture.md` | ✅ |
| 2 | Folder structure specification | `docs/architecture/folder-structure.md` | ✅ |
| 3 | Complete Prisma database schema (46 tables) | `packages/database/prisma/schema.prisma` | ✅ |
| 4 | ER diagram | `docs/diagrams/er-diagram.md` | ✅ |
| 5 | REST API contract (OpenAPI 3.1) | `docs/api/openapi.yaml` | ✅ |
| 6 | GraphQL schema | `docs/api/graphql-schema.md` | ✅ |
| 7 | UI wireframes (10 screens) | `docs/ui/wireframes.md` | ✅ |
| 8 | Design system specification | `docs/ui/design-system.md` | ✅ |
| 9 | Monorepo workspace configuration | `package.json`, `pnpm-workspace.yaml`, `turbo.json` | ✅ |
| 10 | Environment variable template | `.env.example` | ✅ |
| 11 | Implementation plan | `docs/implementation-plan.md` | ✅ |

### Phase 0 Checklist

- [x] Monorepo structure created (`apps/`, `packages/`, `docker/`, `docs/`, `k8s/`)
- [x] Database schema with all 46 tables, enums, indexes, and relations
- [x] REST API contract with 50+ endpoints across 16 resource groups
- [x] GraphQL schema with queries, mutations, and subscriptions
- [x] Architecture diagrams (system, data flow, deployment, ER)
- [x] UI wireframes for all major screens
- [x] Design system with colors, typography, components, shortcuts
- [x] Technology decisions documented with rationale

---

## Phase 1: Authentication & Infrastructure

**Status:** Pending approval  
**Goal:** Runnable development environment with authentication and user management.

### Scope

| Area | Tasks |
|------|-------|
| **Docker** | `docker-compose.yml` with PostgreSQL, Redis, Elasticsearch, MinIO (S3), MailHog |
| **Database** | Prisma migrations, seed script with system roles/permissions |
| **Backend scaffold** | NestJS app with module structure, global pipes/filters/guards |
| **Auth** | Email/password registration & login, JWT + refresh token rotation |
| **OAuth** | Google OAuth 2.0, Microsoft OAuth 2.0 |
| **Passkeys** | WebAuthn registration and authentication |
| **2FA** | TOTP setup, verification, backup codes |
| **Users** | Profile CRUD, settings, theme preference |
| **RBAC** | Role and permission seeding, authorization guards |
| **Frontend scaffold** | Next.js app with ShadCN UI, TailwindCSS, dark/light theme |
| **Login UI** | Login page with OAuth, passkey, and password forms |
| **Settings UI** | Basic settings page (theme, profile) |
| **CI** | GitHub Actions: lint, typecheck, test, build |
| **Security** | Rate limiting, CSRF, helmet, CORS, input validation |

### Exit Criteria

- [ ] `docker compose up` starts all services without errors
- [ ] User can register, login, and logout via REST API
- [ ] Google and Microsoft OAuth flows work end-to-end
- [ ] Passkey registration and login work in browser
- [ ] 2FA can be enabled and verified
- [ ] Frontend login page renders and authenticates
- [ ] JWT refresh token rotation works correctly
- [ ] RBAC guards enforce permissions on protected routes
- [ ] CI pipeline passes on push

### Estimated Files: ~80

---

## Phase 2: Email Core

**Status:** Not started  
**Goal:** Full email sync, inbox, threading, and compose/send functionality.

### Scope

| Area | Tasks |
|------|-------|
| **Email protocols** | IMAP/SMTP adapter, Gmail API adapter, Microsoft Graph adapter |
| **Sync engine** | Background sync workers (BullMQ), incremental sync, error recovery |
| **Folders** | System folder creation, custom folders, folder counts |
| **Threads** | Thread grouping, conversation view, thread list with pagination |
| **Messages** | Message CRUD, read/unread, star, batch operations |
| **Compose** | Rich text editor (TipTap), draft auto-save, recipient input |
| **Send** | Outbound queue, SMTP delivery, undo send (30s window) |
| **Schedule** | Scheduled send with BullMQ delayed jobs |
| **Attachments** | S3 upload/download, drag-and-drop, inline images, large files |
| **Inbox UI** | Three-panel layout, virtual thread list, thread detail view |
| **Composer UI** | Full composer with toolbar, attachments, signatures |
| **WebSocket** | Realtime inbox updates, new email notifications |

### Exit Criteria

- [ ] Connect Gmail account and sync emails
- [ ] Connect IMAP account and sync emails
- [ ] Inbox displays threads with correct unread counts
- [ ] Open thread shows full conversation with HTML rendering
- [ ] Compose and send email via SMTP
- [ ] Undo send works within 30-second window
- [ ] Schedule send delivers at specified time
- [ ] Attachments upload to S3 and download correctly
- [ ] Realtime updates appear without page refresh
- [ ] Draft auto-save works every 30 seconds

### Estimated Files: ~120

---

## Phase 3: Search, Organization & Productivity

**Status:** Not started  
**Goal:** Search, labels, rules, contacts, calendar, and tasks.

### Scope

| Area | Tasks |
|------|-------|
| **Elasticsearch** | Index emails on sync, mapping configuration |
| **Search** | Keyword search, faceted filters, natural language search |
| **Labels** | CRUD, apply/remove, color coding |
| **Rules engine** | Condition evaluation, action execution, rule CRUD |
| **Contacts** | CRM contacts, tags, notes, email timeline |
| **Calendar** | Events CRUD, Google/Microsoft calendar sync, meeting rooms |
| **Tasks** | Task CRUD, email-to-task conversion, kanban board |
| **Snooze** | Snooze threads, wake-up job |
| **Search UI** | Search bar, NL input, filter chips, results |
| **Contacts UI** | Contact list, detail view, timeline |
| **Calendar UI** | Month/week/day views, event creation modal |
| **Tasks UI** | Kanban board with drag-and-drop |

### Exit Criteria

- [ ] Search "invoices from Siemens" returns correct results
- [ ] Labels can be created, applied, and filtered
- [ ] Rules auto-move, auto-label, and auto-forward emails
- [ ] Contacts show email history timeline
- [ ] Calendar syncs with Google Calendar
- [ ] Tasks can be created from emails and managed in kanban view
- [ ] Snoozed emails reappear at scheduled time

### Estimated Files: ~100

---

## Phase 4: AI, Teams & Admin

**Status:** Not started  
**Goal:** AI features, team collaboration, notifications, and admin panel.

### Scope

| Area | Tasks |
|------|-------|
| **AI service** | Provider abstraction (OpenAI, Anthropic, Gemini) |
| **AI features** | Reply, summary, rewrite, translate, tone, grammar, categorization, spam detection, auto-label, task/meeting extraction |
| **Shared mailboxes** | Create, assign members, shared inbox view |
| **Delegation** | Send-as, send-on-behalf permissions |
| **Collision detection** | Realtime warning when two users edit same thread |
| **Internal notes** | Team-only notes on threads |
| **Notifications** | In-app, browser push, desktop, email, sound |
| **Admin panel** | User management, roles, storage, analytics, audit logs, AI usage |
| **AI UI** | AI action buttons, suggestion panels, summary cards |
| **Admin UI** | Dashboard, user table, analytics charts, audit log viewer |

### Exit Criteria

- [ ] AI reply generates contextual response
- [ ] AI summary summarizes thread accurately
- [ ] Shared mailbox accessible by team members
- [ ] Collision warning appears when two users open same draft
- [ ] Notifications delivered via configured channels
- [ ] Admin can view users, audit logs, and AI usage
- [ ] All 18 AI features functional with provider fallback

### Estimated Files: ~90

---

## Phase 5: Production Hardening

**Status:** Not started  
**Goal:** Performance optimization, comprehensive testing, security hardening, production deployment.

### Scope

| Area | Tasks |
|------|-------|
| **Performance** | Virtual lists, Redis caching, image optimization, lazy loading |
| **Unit tests** | Vitest for all services and utilities (80%+ coverage) |
| **Integration tests** | API endpoint tests with test database |
| **E2E tests** | Playwright for critical user flows |
| **Security audit** | OWASP checklist, penetration testing, dependency audit |
| **Kubernetes** | Production manifests, HPA, ingress, secrets |
| **CI/CD** | Staging and production deployment pipelines |
| **Monitoring** | Health checks, structured logging, error tracking |
| **Documentation** | Deployment guide, API docs (Swagger UI), runbook |

### Exit Criteria

- [ ] 80%+ test coverage on backend services
- [ ] E2E tests pass for login, inbox, compose, search flows
- [ ] Lighthouse performance score > 90
- [ ] OWASP Top 10 vulnerabilities addressed
- [ ] `docker compose up` works for full stack
- [ ] Kubernetes manifests deploy to staging
- [ ] CI/CD deploys to staging on merge to main
- [ ] Swagger UI accessible at `/api/docs`

### Estimated Files: ~60

---

## Total Project Estimate

| Phase | Files | Key Milestone |
|-------|-------|---------------|
| Phase 0 | 15 | Architecture complete |
| Phase 1 | ~80 | Auth + infrastructure |
| Phase 2 | ~120 | Email core |
| Phase 3 | ~100 | Search + productivity |
| Phase 4 | ~90 | AI + teams + admin |
| Phase 5 | ~60 | Production ready |
| **Total** | **~465** | **Deployable SaaS** |

## Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| Email provider API rate limits | Sync delays | Exponential backoff, per-account rate limiting |
| Large attachment storage costs | Budget overrun | Size limits, compression, lifecycle policies |
| AI API costs at scale | High COGS | Caching, user quotas, model selection by tier |
| HTML email XSS | Security breach | DOMPurify sanitization, CSP headers |
| Elasticsearch cluster sizing | Search latency | Index lifecycle management, shard optimization |

## Approval Gate

**Phase 0 is complete.** Please review the deliverables and approve to proceed with **Phase 1: Authentication & Infrastructure**.
