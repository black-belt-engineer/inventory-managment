# Bank Office Asset Management MVP

Nest.js backend + React (Vite) frontend for asset lifecycle, RBAC (Admin/Employee), QR scan, and risk (aging) reporting.

## Quick start

- **Full setup and run guide**: [specs/001-bank-asset-management-mvp/quickstart.md](specs/001-bank-asset-management-mvp/quickstart.md)

## Prerequisites

- Node.js 20 LTS, npm or pnpm
- Docker and Docker Compose (for containerized run)
- PostgreSQL 15+ (if running backend locally without Docker)

## Environment

- **Backend**: Copy `backend/.env.example` to `backend/.env` and set:
  - `DATABASE_URL` – PostgreSQL connection string
  - `JWT_SECRET` – Secret for JWT signing
  - `JWT_EXPIRES_IN` – e.g. `7d`
  - `PORT` – e.g. `3000`
- Backend validates env at startup via `@nestjs/config` + Zod.

## Local development

```bash
# Backend
cd backend && cp .env.example .env && npm install && npm run migration:run && npm run seed && npm run start:dev

# Frontend (separate terminal)
cd frontend && npm install && npm run dev
```

API: `http://localhost:3000`. App: `http://localhost:5173` (Vite proxies `/api` to backend).

## Docker (full stack)

From repo root:

```bash
docker compose -f docker/docker-compose.yml up -d
```

- Nginx: `http://localhost:80` (proxies `/api` to backend, serves SPA).
- First run: backend runs migrations and seed on start.

See [quickstart](specs/001-bank-asset-management-mvp/quickstart.md) for verification steps (login, create asset, scanner, risk).

## Backend tests and coverage

```bash
cd backend
npm test
npm run test:cov   # Enforces ≥80% coverage (constitution)
npm run test:e2e   # E2E (requires PostgreSQL)
```

## Repository layout

- `backend/` – Nest.js API (TypeORM, PostgreSQL, JWT, RBAC)
- `frontend/` – React SPA (Vite, shadcn/ui, TanStack Query)
- `docker/` – Dockerfiles and docker-compose for backend, frontend (Nginx), and PostgreSQL
