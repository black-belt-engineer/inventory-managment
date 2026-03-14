# Research: Bank Office Asset Management MVP

**Branch**: `001-bank-asset-management-mvp`  
**Date**: 2025-03-14

## Technology Decisions

### Backend: Nest.js + TypeORM (PostgreSQL)

- **Decision**: Use Nest.js with TypeORM and PostgreSQL.
- **Rationale**: Constitution mandates Nest.js and PostgreSQL; TypeORM provides migrations, entity lifecycle, and subscribers for automatic AssetLog on status change. Aligns with Clean Architecture (entities, repositories, use cases).
- **Alternatives considered**: Prisma (simpler API but no built-in entity subscribers; audit logging would be manual in services).

### Configuration: .env as SSoT with Zod

- **Decision**: Single source of truth for config is `.env`; validate with `@nestjs/config` and Zod schemas at bootstrap.
- **Rationale**: Prevents runtime misconfiguration; Zod gives type-safe env and clear validation errors. No need for separate config service files for non-secrets.
- **Alternatives considered**: Config module without validation (rejected: constitution requires secure, predictable config).

### Frontend: React + Vite + shadcn/ui + Tailwind

- **Decision**: React 18 with Vite; UI with shadcn/ui and Tailwind CSS.
- **Rationale**: Vite gives fast HMR and build; shadcn/ui provides accessible, customizable components; Tailwind supports responsive and mobile-first layouts (admin desktop + scan mobile).
- **Alternatives considered**: Next.js (not required for SPA + separate API; Vite keeps build simple and aligns with “static build served by Nginx”).

### State & Forms: TanStack Query, Zod, React Hook Form

- **Decision**: TanStack Query for server state; Zod for schema validation; React Hook Form for forms.
- **Rationale**: Clear separation of server cache (Query) vs form state (RHF); Zod validates API payloads and forms; reduces boilerplate and keeps validation single-sourced.
- **Alternatives considered**: Redux (heavier; Query sufficient for API-driven UI).

### Auth: JWT with Admin/Employee RBAC

- **Decision**: JWT-based login; roles Admin and Employee; guards enforce RBAC on asset create/delete (Admin only) and asset list (Employee sees only own assignments).
- **Rationale**: Spec and constitution require token-based auth and strict RBAC; JWT is standard for stateless API auth.
- **Alternatives considered**: Session cookies (acceptable but JWT chosen for API-first and future mobile/SPA consistency).

### Asset Ownership: Polymorphic (owner_type + owner_id)

- **Decision**: Asset has `owner_type` (EMPLOYEE | DEPARTMENT | BRANCH) and `owner_id`; resolution via type and ID.
- **Rationale**: Supports assignment to employee, department, or branch; matches bank org model; keeps one Asset table.
- **Alternatives considered**: Separate FK columns per owner type (more columns, similar flexibility); single `current_owner_id` (spec originally had this; extended to polymorphic per user request).

### Audit: TypeORM Subscriber → AssetLog

- **Decision**: TypeORM subscriber on Asset entity (and any other audited entities) that inserts AssetLog rows on status/assignment change; no updates or deletes on AssetLog.
- **Rationale**: Constitution requires immutable audit log; subscriber centralizes logging and avoids forgetting it in services.
- **Alternatives considered**: Manual logging in each service (error-prone); triggers in DB (harder to test and version with app).

### Lifecycle: IN_REPAIR → REGISTERED; LOST/WRITTEN_OFF Terminal

- **Decision**: REGISTERED → ASSIGNED (with owner_type/owner_id); ASSIGNED → IN_REPAIR | LOST | WRITTEN_OFF; IN_REPAIR → REGISTERED only. LOST and WRITTEN_OFF are terminal unless manual override + audit.
- **Rationale**: Matches user-specified state machine and constitution (no un-audited reversal from terminal states).
- **Alternatives considered**: IN_REPAIR → ASSIGNED only (user explicitly allowed IN_REPAIR → REGISTERED for “return to pool”).

### Infrastructure: Docker + Nginx

- **Decision**: Multi-container setup; Nginx as reverse proxy for `/api/*` to Nest.js and static server for React build; SPA fallback so React Router works.
- **Rationale**: Single entrypoint for local/production; mirrors production; .env and docker-compose for local dev.
- **Alternatives considered**: Frontend dev server proxying to API (good for dev; Docker still needed for “containerized” deliverable).

### QR: Generate + Resolve in App

- **Decision**: Backend provides “asset by ID” (or by slug/code); frontend generates QR payload (e.g. URL to `/assets/:id` or `/scan?code=:id`); scanner page uses WebCam + QR library to decode and navigate.
- **Rationale**: No external QR service; full control; mobile-responsive scanner page with React hooks.
- **Alternatives considered**: Third-party QR API (unnecessary for static payloads).

## Resolved Clarifications

- All Technical Context items were specified by the user; no NEEDS CLARIFICATION remained after applying the above decisions.
