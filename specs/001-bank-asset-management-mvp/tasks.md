# Tasks: Bank Office Asset Management MVP

**Input**: Design documents from `/specs/001-bank-asset-management-mvp/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Constitution mandates TDD for core business rules (status transitions) and ≥80% backend unit coverage. Test tasks are required for status machine and backend; contract/integration tests included for API.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story (US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/`, `backend/test/`
- **Frontend**: `frontend/src/`
- **Docker**: `docker/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create repository structure: `backend/`, `frontend/`, `docker/` per plan.md
- [x] T002 Initialize Nest.js backend in `backend/` with TypeScript, TypeORM, and PostgreSQL driver
- [x] T003 Initialize React app in `frontend/` with Vite, TypeScript, and base dependencies
- [x] T004 [P] Configure ESLint and Prettier in `backend/` and `frontend/`
- [x] T005 [P] Add `backend/.env.example` and document required vars (DATABASE_URL, JWT_SECRET, PORT)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story. No user story work can begin until this phase is complete.

### Config & Database

- [x] T006 Implement .env as SSoT: add `@nestjs/config` and Zod validation in `backend/src/config/` (load and validate at bootstrap)
- [x] T007 Setup TypeORM in `backend/src/` with PostgreSQL connection and migrations directory
- [x] T008 [P] Create Department entity in `backend/src/modules/user/entities/department.entity.ts`
- [x] T009 [P] Create Branch entity in `backend/src/modules/user/entities/branch.entity.ts`
- [x] T010 [P] Create Employee entity in `backend/src/modules/user/entities/employee.entity.ts` (FK to Department, Branch, optional User)
- [x] T011 Create User entity in `backend/src/modules/user/entities/user.entity.ts` (email, password_hash, role ADMIN|EMPLOYEE, optional employee_id)
- [x] T012 [P] Create Asset entity in `backend/src/modules/asset/entities/asset.entity.ts` (name, type, category, serial_number, current_status, owner_type, owner_id, registration_date)
- [x] T013 [P] Create AssetLog entity in `backend/src/modules/asset-log/entities/asset-log.entity.ts` (asset_id, action, old_value, new_value, changed_by_user_id, timestamp); ensure no update/delete
- [x] T014 Create and run initial TypeORM migration for all entities
- [x] T015 Implement seed script in `backend/seeds/` for at least one Department, one Branch, and one or more Employees (and optional Users)

### Auth & RBAC

- [x] T016 Implement JWT strategy and auth module in `backend/src/modules/auth/` (login, token issue)
- [x] T017 Implement RolesGuard and @Roles decorator in `backend/src/common/guards/` for Admin vs Employee
- [x] T018 Protect asset create/delete and status change with Admin-only guard; document RBAC in README

### Audit (Subscriber)

- [x] T019 Implement TypeORM subscriber in `backend/src/modules/asset-log/` that inserts AssetLog row on every Asset status/assignment change (action, old_value, new_value, changed_by_user_id, timestamp)

### Error & Logging

- [x] T020 Configure global exception filter and structured logging in `backend/src/common/`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 & 3 — Admin Registers/Manages Assets + Status Lifecycle (P1) — MVP

**Goal**: Admins can create, assign, transition status, and delete assets; all changes produce immutable AssetLog entries. State machine is strictly enforced.

**Independent Test**: Admin can create asset → assign (REGISTERED→ASSIGNED with owner) → move to IN_REPAIR → WRITTEN_OFF; invalid transitions rejected; each change has one AssetLog entry.

### Tests for US1/US3 (TDD — write first, then implement)

- [x] T021 [P] [US1] Unit tests for status machine transitions in `backend/test/unit/asset-status.e2e-spec.ts` (or .spec.ts): valid transitions succeed, invalid rejected; LOST/WRITTEN_OFF terminal unless override
- [x] T022 [P] [US1] Unit tests for AssetService (create, duplicate serial_number rejected, delete) in `backend/test/unit/asset.service.spec.ts`
- [x] T023 [US1] Integration test: POST /api/assets (Admin), PATCH status, GET /api/assets/:id, GET /api/assets/:id/log, DELETE (Admin) in `backend/test/integration/assets.e2e-spec.ts`

### Implementation for US1/US3

- [x] T024 [US1] Implement status machine library in `backend/src/modules/asset/domain/` or `backend/src/modules/asset/` (REGISTERED→ASSIGNED with owner; ASSIGNED→IN_REPAIR|LOST|WRITTEN_OFF; IN_REPAIR→REGISTERED; LOST/WRITTEN_OFF terminal)
- [x] T025 [US1] Implement AssetService in `backend/src/modules/asset/asset.service.ts` (CRUD, status transition validation using machine)
- [x] T026 [US1] Implement AssetController in `backend/src/modules/asset/asset.controller.ts`: POST /api/assets, GET /api/assets (Admin all; filter later for Employee in US2), GET /api/assets/:id, PATCH /api/assets/:id/status, DELETE /api/assets/:id
- [x] T027 [US1] Implement GET /api/assets/:id/log in AssetController or dedicated controller; ensure subscriber logs all status changes
- [x] T028 [US1] Add DTOs and Zod validation for create asset and PATCH status (owner_type/owner_id required when status=ASSIGNED)
- [x] T029 [US1] Enforce duplicate serial_number check on create; return 400 with clear message

**Checkpoint**: US1 and US3 are complete; Admin can full lifecycle and audit is immutable.

---

## Phase 4: User Story 2 — Employee Views Assigned Assets and Scans QR (P2)

**Goal**: Employees see only assets assigned to them (owner_type=EMPLOYEE, owner_id=current user’s employee_id). Scanner page resolves QR to asset detail; mobile-friendly.

**Independent Test**: Employee sees only their assets; scan QR → asset detail page loads.

### Tests for US2

- [ ] T030 [P] [US2] Integration test: GET /api/assets as Employee returns only assets where owner_type=EMPLOYEE and owner_id=current user’s employee_id in `backend/test/integration/assets-employee.e2e-spec.ts`
- [ ] T031 [P] [US2] Integration test: GET /api/assets/:id as Employee for asset not assigned to them returns 403

### Backend for US2

- [x] T032 [US2] In AssetController or service, apply filter for role Employee: return only assets where owner_type=EMPLOYEE and owner_id = req.user.employeeId (from JWT)

### Frontend for US2

- [x] T033 Setup Vite proxy or env so frontend can call /api; add TanStack Query, Zod, React Hook Form, and shadcn/ui to `frontend/`
- [x] T034 [P] [US2] Implement auth context and login page in `frontend/src/` (store token, user role); call POST /api/auth/login
- [x] T035 [P] [US2] Implement API client and Zod response schemas in `frontend/src/lib/` for assets and auth
- [x] T036 [US2] Admin: Global Inventory Table in `frontend/src/pages/` using TanStack Table with status and category filters; GET /api/assets
- [x] T037 [US2] Employee: “My Equipment” card view in `frontend/src/pages/`; GET /api/assets (filtered by backend for Employee)
- [x] T038 [US2] Asset Detail page in `frontend/src/pages/`: show asset fields, Status Timeline from GET /api/assets/:id/log, and QR code generator (payload = app URL to this asset e.g. /assets/:id)
- [x] T039 [US2] Scanner page in `frontend/src/pages/`: mobile-responsive WebCam QR scanner (e.g. react-qr-reader or browser API); decode → extract asset id → navigate to Asset Detail or fetch GET /api/assets/:id; handle 403/404 with “not found” message
- [x] T040 [US2] Add React Router routes: /login, /assets, /assets/:id, /scan; protect routes by role (Admin vs Employee)

**Checkpoint**: US2 complete; Employee list and QR scan to detail work.

---

## Phase 5: User Story 4 — Risk Analysis Flags Aging Assets (P3)

**Goal**: Assets with registration_date older than 3 years are flagged as Aging and exposed via API and optionally in UI.

**Independent Test**: GET /api/risk/aging returns only assets where registration_date &lt; (today - 3 years).

### Tests for US4

- [x] T041 [P] [US4] Unit test for aging query (mock repo or integration) in `backend/test/unit/risk.service.spec.ts`
- [x] T042 [P] [US4] Integration test: GET /api/risk/aging returns correct list in `backend/test/integration/risk.e2e-spec.ts`

### Implementation for US4

- [x] T043 [US4] Implement RiskService in `backend/src/modules/risk/risk.service.ts` (query assets where registration_date &lt; now - 3 years)
- [x] T044 [US4] Implement GET /api/risk/aging in `backend/src/modules/risk/risk.controller.ts` (Admin only)
- [x] T045 [US4] Optional: add Risk/Aging view in frontend (e.g. table or list of aging assets) in `frontend/src/pages/`

**Checkpoint**: US4 complete; aging assets visible.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Docker orchestration, coverage gate, docs.

- [x] T046 [P] Add backend Dockerfile in `docker/Dockerfile.backend` (build and run Nest.js)
- [x] T047 Add frontend Dockerfile in `docker/Dockerfile.frontend` (multi-stage: build with Vite, serve with Nginx); copy built assets to Nginx html dir
- [x] T048 Add Nginx config in `docker/nginx.conf`: proxy /api/* to backend container; serve index.html for all other routes (SPA fallback for React Router)
- [x] T049 Create docker-compose.yml in `docker/` (or repo root): backend, frontend (built image), PostgreSQL; optional Nginx as single entrypoint
- [x] T050 Enforce ≥80% backend unit coverage in Jest config and fail CI below threshold (constitution)
- [x] T051 [P] Add or update README with setup, .env example, and link to specs/001-bank-asset-management-mvp/quickstart.md
- [x] T052 Run quickstart.md validation: backend and frontend start; login, create asset, status transition, Employee filter, scan flow

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories.
- **Phase 3 (US1/US3)**: Depends on Phase 2.
- **Phase 4 (US2)**: Depends on Phase 2; uses same Asset API with Employee filter.
- **Phase 5 (US4)**: Depends on Phase 2 (Asset entity with registration_date).
- **Phase 6 (Polish)**: Depends on Phases 3–5 for full stack.

### User Story Completion Order

- **US1/US3 (P1)**: First story to complete after foundation — Admin CRUD + state machine + audit.
- **US2 (P2)**: Second — Employee list + Scanner + QR.
- **US4 (P3)**: Third — Risk/aging.

### Within Each User Story

- Tests MUST be written and fail before implementation (TDD for status machine).
- Entities → Services → Controllers → Frontend pages.

### Parallel Opportunities

- Phase 1: T004, T005 can run in parallel.
- Phase 2: T008, T009, T010, T012, T013 in parallel; T021, T022 in Phase 3; T030, T031 in Phase 4; T034, T035; T041, T042 in Phase 5; T046, T051 in Phase 6.

---

## Implementation Strategy

### MVP First (User Story 1 + 3)

1. Complete Phase 1: Setup  
2. Complete Phase 2: Foundational  
3. Complete Phase 3: US1/US3 (Admin + status machine + audit)  
4. **STOP and VALIDATE**: Admin can create, assign, transition, delete; audit log immutable; invalid transitions rejected.  
5. Deploy/demo backend API if ready.

### Incremental Delivery

1. Phase 1 + 2 → foundation ready.  
2. Phase 3 → MVP (Admin + lifecycle + audit).  
3. Phase 4 → Employee list + Scanner + QR.  
4. Phase 5 → Risk/aging.  
5. Phase 6 → Docker + Nginx + coverage gate.

### Parallel Team Strategy

- After Phase 2: Developer A — Phase 3 (backend assets + state machine). Developer B — Phase 4 (frontend + scanner). Developer C — Phase 5 (risk). Then Phase 6 together.

---

## Notes

- [P] = different files, no dependencies on other tasks in same phase where applicable.
- [USn] maps task to user story for traceability.
- Constitution: TDD for status transitions; ≥80% backend unit coverage; RBAC and immutable AssetLog required.
- Paths follow plan: `backend/src/modules/{asset,asset-log,auth,user,risk}`, `frontend/src/pages/`, `frontend/src/lib/`, `docker/`.
