# MailSphere AI – Deployment Guide

## Prerequisites

- Docker & Docker Compose
- Node.js 20+ and pnpm 9+ (for local development)
- Kubernetes cluster (for production)

## Quick Start (Docker Compose)

```bash
# Clone and configure
cp .env.example .env

# Start everything
docker compose up -d

# The stack includes:
# - PostgreSQL (5432)
# - Redis (6379)
# - Elasticsearch (9200)
# - MinIO S3 (9000, console 9001)
# - MailHog SMTP (1025, UI 8025)
# - API (4000)
# - Web (3000)
```

Access:
- **Web App**: http://localhost:3000
- **API**: http://localhost:4000
- **Swagger**: http://localhost:4000/api/docs
- **GraphQL**: http://localhost:4000/api/graphql
- **MailHog**: http://localhost:8025

Default accounts (after seed):
- `admin@mailsphere.ai` / `MailSphere123!`
- `demo@mailsphere.ai` / `Demo1234!`

## Local Development

```bash
./scripts/setup.sh    # One-time setup
pnpm dev              # Start API + Web with hot reload
```

## Environment Variables

See `.env.example` for all configuration options. Required for production:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` | JWT signing secret (min 32 chars) |
| `JWT_REFRESH_SECRET` | Refresh token secret (min 32 chars) |
| `ENCRYPTION_KEY` | AES-256 key for credential encryption |
| `S3_*` | S3/MinIO storage configuration |
| `GOOGLE_CLIENT_ID/SECRET` | Google OAuth (optional) |
| `MICROSOFT_CLIENT_ID/SECRET` | Microsoft OAuth (optional) |
| `OPENAI_API_KEY` | OpenAI for AI features (optional) |

## Kubernetes Deployment

```bash
# Apply base manifests
kubectl apply -f k8s/base/

# Create secrets
kubectl create secret generic mailsphere-secrets \
  --from-env-file=.env

# For production overlays
kubectl apply -k k8s/overlays/production/
```

## CI/CD

- **CI**: Runs on every push — lint, build, test, typecheck
- **CD Staging**: Builds Docker images on merge to main

## Architecture

See [System Architecture](architecture/system-architecture.md) for full details.
