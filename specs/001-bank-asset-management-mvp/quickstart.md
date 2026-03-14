# Quickstart: Bank Office Asset Management MVP

**Branch**: `001-bank-asset-management-mvp`

## Prerequisites

- Node.js 20 LTS, pnpm or npm
- Docker and Docker Compose (for containerized run)
- PostgreSQL 15+ (if running backend locally without Docker)

## Local Development (without Docker)

### Backend

```bash
cd backend
cp .env.example .env   # Fill DB_URL, JWT_SECRET, etc.
pnpm install
pnpm run migration:run
pnpm run seed
pnpm run start:dev
```

API: `http://localhost:3000` (or port from `.env`). Health: `GET /api/health` (if implemented).

### Frontend

```bash
cd frontend
pnpm install
pnpm run dev
```

App: `http://localhost:5173`. Set `VITE_API_BASE=/api` and proxy `/api` to backend in Vite config if needed.

### Environment (SSoT)

- `.env` in `backend/` is validated at startup via `@nestjs/config` + Zod. Required vars (example): `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`.

## Local Development (Docker)

From repo root:

```bash
docker compose -f docker/docker-compose.yml up -d
```

- Nginx: `http://localhost:80` (or mapped port)
- `/api/*` → Nest.js backend
- `/*` → React SPA (built and served by Nginx)

First run: build frontend image and run migrations/seed inside backend container or via init job (see docker setup).

## Key URLs (Frontend)

- **Admin**: Global inventory table (filters: status, category)
- **Employee**: “My Equipment” card view
- **Asset detail**: Status timeline + QR code (link to this asset)
- **Scanner**: Mobile-friendly WebCam QR scan → resolve to asset detail

## Verification

1. Login as Admin → create asset → set status ASSIGNED (choose owner) → check AssetLog for entries.
2. Login as Employee → see only assigned assets; open Scanner → scan QR → land on asset detail.
3. Attempt invalid transition (e.g. ASSIGNED → REGISTERED) → expect 400.
4. Risk: GET `/api/risk/aging` → only assets with `registration_date` &gt; 3 years ago.
