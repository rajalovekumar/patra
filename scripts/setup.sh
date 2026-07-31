#!/usr/bin/env bash
set -euo pipefail

echo "MailSphere AI - Development Setup"
echo "=================================="

if ! command -v pnpm &>/dev/null; then
  corepack enable
  corepack prepare pnpm@9.15.4 --activate
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env from .env.example"
fi

echo "Starting infrastructure..."
docker compose up -d postgres redis elasticsearch minio minio-init mailhog

echo "Waiting for PostgreSQL..."
until docker compose exec -T postgres pg_isready -U mailsphere &>/dev/null; do
  sleep 2
done

echo "Installing dependencies..."
pnpm install

echo "Generating Prisma client..."
pnpm db:generate

echo "Applying database schema..."
pnpm db:push

echo "Seeding database..."
pnpm --filter @mailsphere/database db:seed

echo "Building packages..."
pnpm build

echo ""
echo "Setup complete!"
echo ""
echo "  Start dev servers:  pnpm dev"
echo "  API:                http://localhost:4000"
echo "  Web:                http://localhost:3000"
echo "  Swagger:            http://localhost:4000/api/docs"
echo "  MailHog:            http://localhost:8025"
echo "  MinIO Console:      http://localhost:9001"
echo ""
echo "  Login: admin@mailsphere.ai / MailSphere123!"
