# Implementation Plan: Bank Office Asset Management MVP

**Branch**: `001-bank-asset-management-mvp` | **Date**: 2025-03-14 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/001-bank-asset-management-mvp/spec.md`

## Summary

Build a containerized Bank Office Asset Management system: Nest.js backend with TypeORM and PostgreSQL, React (Vite) frontend with shadcn/ui, JWT RBAC (Admin/Employee), strict asset lifecycle state machine, immutable AssetLog audit trail, polymorphic assignment (Employee/Department/Branch), QR generation and mobile scanner, and optional Risk Analysis (Aging assets). Delivered in 4 sprints with a multi-container Docker setup (Nginx reverse proxy + static SPA).

## Technical Context

**Language/Version**: TypeScript (strict), Node.js 20 LTS  
**Backend**: Nest.js, TypeORM, PostgreSQL, @nestjs/config (Zod-validated .env as SSoT), JWT auth  
**Frontend**: React 18, Vite, shadcn/ui, Tailwind CSS, TanStack Query, Zod, React Hook Form  
**Storage**: PostgreSQL; migrations for schema; seed script for Departments, Branches, Employees  
**Testing**: Jest (backend unit/integration), TDD for status machine; ≥80% backend unit coverage (constitution)  
**Target Platform**: Web (desktop admin + mobile-responsive scan); Linux containers  
**Project Type**: Web application (backend API + SPA frontend)  
**Infrastructure**: Multi-container Docker; Nginx as reverse proxy for `/api/*` and static server for React build; SPA fallback for React Router  
**Performance Goals**: Sub-second API responses; QR scan-to-detail in &lt;10s on mobile  
**Constraints**: Immutable audit log; RBAC on all asset operations; no LOST/WRITTEN_OFF reversal without override + audit  
**Scale/Scope**: Single-tenant bank office; hundreds of assets; Admin + Employee roles

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|--------|
| Security & Data Integrity | PASS | AssetLog immutable; RBAC Admin/Employee; sensitive data (serial numbers, employee IDs) behind RBAC and minimal logging |
| Code Quality & Architecture | PASS | Clean Architecture + Library-First; Nest.js, TypeScript, PostgreSQL per constitution; status machine in domain library |
| Testing Standards | PASS | TDD for status transitions; ≥80% backend unit coverage; coverage gate in CI |
| UI/UX Consistency | PASS | Desktop (admin table) + mobile (Scan view, My Equipment); shadcn/ui + Tailwind for accessible, responsive UI |
| Operational Rules | PASS | LOST and WRITTEN_OFF terminal; reversal only with manual override + audit entry (per constitution) |

No violations. Complexity Tracking table left empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-bank-asset-management-mvp/
├── plan.md              # This file
├── research.md          # Phase 0 technology decisions
├── data-model.md        # Phase 1 entities and relationships
├── quickstart.md        # Phase 1 local run guide
├── contracts/          # Phase 1 API contracts
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── config/          # @nestjs/config + Zod env validation
│   ├── modules/
│   │   ├── asset/       # Asset entity, service, controller, status machine
│   │   ├── asset-log/   # AssetLog entity, TypeORM subscriber
│   │   ├── auth/        # JWT strategy, guards, RBAC
│   │   ├── user/        # User, Department, Branch, Employee (seed)
│   │   └── risk/        # Aging assets (registration_date > 3 years)
│   ├── common/          # Guards, decorators, DTOs
│   └── main.ts
├── prisma/ or typeorm/  # TypeORM migrations
├── seeds/               # Departments, Branches, Employees
└── test/

frontend/
├── src/
│   ├── components/      # shadcn/ui + feature components
│   ├── pages/           # Admin inventory, Employee "My Equipment", Asset Detail, Scanner
│   ├── hooks/           # TanStack Query, QR scanner (e.g. react-qr-reader or similar)
│   ├── lib/             # API client, Zod schemas, auth
│   └── App.tsx
├── index.html
└── package.json         # Vite, React, TanStack Query, Zod, RHF, shadcn

docker/
├── Dockerfile.backend
├── Dockerfile.frontend  # Multi-stage: build with Vite, serve with Nginx
├── nginx.conf           # /api/* → backend; /* → index.html (SPA)
└── docker-compose.yml   # backend, frontend, postgres, nginx (optional for dev)
```

**Structure Decision**: Option 2 (Web application). Backend and frontend are separate; Docker composes them with Nginx for production-like local runs. Aligns with constitution Library-First by keeping status machine and validation in backend libraries/packages where applicable.

## Complexity Tracking

> No constitution violations. Table intentionally empty.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| —         | —          | —                                   |
