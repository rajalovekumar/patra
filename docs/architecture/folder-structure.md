# MailSphere AI – Folder Structure

```
mailsphere-ai/
├── apps/
│   ├── api/                              # NestJS backend API
│   │   ├── src/
│   │   │   ├── main.ts                   # Application bootstrap
│   │   │   ├── app.module.ts             # Root module
│   │   │   ├── auth/                     # Authentication & authorization
│   │   │   │   ├── auth.module.ts
│   │   │   │   ├── auth.controller.ts
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── strategies/           # Passport strategies (JWT, Google, Microsoft)
│   │   │   │   ├── guards/               # Auth guards, RBAC guards
│   │   │   │   ├── passkey/              # WebAuthn passkey handlers
│   │   │   │   └── two-factor/           # 2FA TOTP/SMS/email
│   │   │   ├── users/                    # User management
│   │   │   ├── emails/                   # Email CRUD, compose, send
│   │   │   │   ├── emails.module.ts
│   │   │   │   ├── emails.controller.ts
│   │   │   │   ├── emails.service.ts
│   │   │   │   ├── compose.service.ts
│   │   │   │   └── send.service.ts
│   │   │   ├── threads/                  # Thread management
│   │   │   ├── folders/                  # Folder operations
│   │   │   ├── labels/                   # Label management
│   │   │   ├── sync/                     # Email sync orchestration
│   │   │   │   ├── sync.module.ts
│   │   │   │   ├── imap.sync.ts
│   │   │   │   ├── gmail.sync.ts
│   │   │   │   └── graph.sync.ts
│   │   │   ├── contacts/                 # CRM contacts
│   │   │   ├── calendar/                 # Calendar & events
│   │   │   ├── tasks/                    # Task management
│   │   │   ├── search/                   # Elasticsearch integration
│   │   │   ├── ai/                       # AI feature services
│   │   │   │   ├── ai.module.ts
│   │   │   │   ├── providers/            # OpenAI, Anthropic, Gemini
│   │   │   │   └── features/             # Reply, summary, rewrite, etc.
│   │   │   ├── rules/                    # Rules engine
│   │   │   ├── teams/                    # Shared mailboxes, delegation
│   │   │   ├── notifications/            # Notification dispatch
│   │   │   ├── admin/                    # Admin panel APIs
│   │   │   ├── storage/                  # S3 attachment service
│   │   │   ├── queue/                    # BullMQ job producers
│   │   │   ├── websocket/                # WebSocket gateway
│   │   │   ├── graphql/                  # GraphQL resolvers
│   │   │   └── common/                   # Shared decorators, filters, pipes
│   │   │       ├── decorators/
│   │   │       ├── filters/
│   │   │       ├── guards/
│   │   │       ├── interceptors/
│   │   │       ├── pipes/
│   │   │       └── utils/
│   │   ├── test/                         # Integration & e2e tests
│   │   ├── Dockerfile
│   │   ├── nest-cli.json
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── web/                              # Next.js frontend
│       ├── src/
│       │   ├── app/                      # App Router pages
│       │   │   ├── (auth)/               # Login, register, 2FA
│       │   │   │   ├── login/
│       │   │   │   ├── register/
│       │   │   │   └── passkey/
│       │   │   ├── (dashboard)/          # Authenticated layout
│       │   │   │   ├── inbox/
│       │   │   │   ├── sent/
│       │   │   │   ├── drafts/
│       │   │   │   ├── starred/
│       │   │   │   ├── spam/
│       │   │   │   ├── trash/
│       │   │   │   ├── archive/
│       │   │   │   ├── snoozed/
│       │   │   │   ├── [folderId]/
│       │   │   │   ├── thread/[threadId]/
│       │   │   │   ├── compose/
│       │   │   │   ├── search/
│       │   │   │   ├── contacts/
│       │   │   │   ├── calendar/
│       │   │   │   ├── tasks/
│       │   │   │   ├── settings/
│       │   │   │   └── admin/
│       │   │   ├── layout.tsx
│       │   │   └── globals.css
│       │   ├── components/
│       │   │   ├── ui/                   # ShadCN UI primitives
│       │   │   ├── layout/               # Sidebar, header, command palette
│       │   │   ├── email/                # Thread list, message view, actions
│       │   │   ├── composer/             # Rich text editor, attachments
│       │   │   ├── contacts/             # Contact cards, CRM views
│       │   │   ├── calendar/             # Calendar grid, event modals
│       │   │   ├── tasks/                # Kanban board, task cards
│       │   │   ├── search/               # Search bar, results, NL input
│       │   │   ├── settings/             # Settings panels
│       │   │   ├── admin/                # Admin dashboard components
│       │   │   └── ai/                   # AI action buttons, panels
│       │   ├── hooks/                    # Custom React hooks
│       │   ├── lib/                      # API client, utils, constants
│       │   ├── stores/                   # Zustand stores
│       │   ├── styles/                   # Global styles, themes
│       │   └── types/                    # Frontend-specific types
│       ├── public/                       # Static assets
│       ├── Dockerfile
│       ├── next.config.ts
│       ├── tailwind.config.ts
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   ├── database/                         # Prisma ORM
│   │   ├── prisma/
│   │   │   ├── schema.prisma             # Complete database schema
│   │   │   ├── migrations/               # Migration history
│   │   │   └── seed.ts                   # Seed data script
│   │   ├── src/
│   │   │   └── index.ts                  # Prisma client export
│   │   └── package.json
│   │
│   ├── shared/                           # Shared types & utilities
│   │   ├── src/
│   │   │   ├── types/                    # Shared TypeScript interfaces
│   │   │   ├── constants/                # App-wide constants
│   │   │   ├── validators/               # Shared Zod schemas
│   │   │   └── utils/                    # Shared utility functions
│   │   └── package.json
│   │
│   └── email-protocols/                  # Email protocol adapters
│       ├── src/
│       │   ├── imap/                     # IMAP client wrapper
│       │   ├── smtp/                     # SMTP client wrapper
│       │   ├── pop3/                     # POP3 client wrapper
│       │   ├── gmail/                    # Gmail API adapter
│       │   └── graph/                    # Microsoft Graph adapter
│       └── package.json
│
├── docker/
│   ├── api/Dockerfile                    # API production image
│   ├── web/Dockerfile                    # Web production image
│   ├── nginx/nginx.conf                  # Reverse proxy config
│   ├── postgres/init.sql                 # DB initialization
│   ├── elasticsearch/                    # ES config
│   └── redis/                            # Redis config
│
├── k8s/
│   ├── base/                             # Base Kubernetes manifests
│   │   ├── api-deployment.yaml
│   │   ├── web-deployment.yaml
│   │   ├── worker-deployment.yaml
│   │   ├── services.yaml
│   │   └── ingress.yaml
│   └── overlays/
│       ├── staging/                      # Staging environment patches
│       └── production/                   # Production environment patches
│
├── scripts/
│   ├── setup.sh                          # Initial development setup
│   ├── migrate.sh                        # Run database migrations
│   └── seed.sh                           # Seed development data
│
├── docs/
│   ├── architecture/                     # Architecture documents
│   ├── api/                              # API contracts (OpenAPI, GraphQL)
│   ├── ui/                               # UI wireframes & design system
│   ├── diagrams/                         # ER diagrams, flow diagrams
│   ├── deployment/                       # Deployment guides
│   └── implementation-plan.md            # Phased implementation plan
│
├── .github/
│   └── workflows/
│       ├── ci.yml                        # Lint, test, build
│       ├── cd-staging.yml                # Deploy to staging
│       └── cd-production.yml             # Deploy to production
│
├── docker-compose.yml                    # Local development stack
├── docker-compose.prod.yml               # Production-like local stack
├── package.json                          # Root workspace config
├── pnpm-workspace.yaml
├── turbo.json
├── .env.example
├── .gitignore
├── AGENTS.md
└── README.md
```

## Package Naming Convention

| Package | NPM Name |
|---------|----------|
| API | `@mailsphere/api` |
| Web | `@mailsphere/web` |
| Database | `@mailsphere/database` |
| Shared | `@mailsphere/shared` |
| Email Protocols | `@mailsphere/email-protocols` |

## Import Rules

- `apps/*` may import from `packages/*`
- `packages/shared` has no internal package dependencies
- `packages/database` depends only on Prisma
- `packages/email-protocols` depends on `packages/shared`
- No circular dependencies between packages
- Frontend never imports backend code directly
