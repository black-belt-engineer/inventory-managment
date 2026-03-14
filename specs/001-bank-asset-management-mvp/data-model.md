# Data Model: Bank Office Asset Management MVP

**Branch**: `001-bank-asset-management-mvp`  
**Date**: 2025-03-14

## Entity Relationship Overview

- **Asset** references an owner via polymorphic `owner_type` + `owner_id` (Employee, Department, or Branch).
- **AssetLog** is append-only; each row is one audit event (e.g. status change) with who and when.
- **User** represents identity and role (Admin/Employee); used for auth and `changed_by_user_id` in AssetLog.
- **Department**, **Branch**, **Employee** are seed data; Employee links to User where applicable.

## Entities

### Asset

| Field            | Type     | Constraints / Notes                                      |
|------------------|----------|----------------------------------------------------------|
| id               | UUID     | PK, generated                                            |
| name             | string   | Required                                                 |
| type             | string   | Required (e.g. LAPTOP, MONITOR)                          |
| category         | string   | Required (e.g. IT, FURNITURE)                            |
| serial_number    | string   | Required; unique among active assets                     |
| current_status   | enum     | REGISTERED \| ASSIGNED \| IN_REPAIR \| LOST \| WRITTEN_OFF |
| owner_type       | enum     | EMPLOYEE \| DEPARTMENT \| BRANCH \| null when REGISTERED  |
| owner_id         | UUID     | FK to Employee/Department/Branch by owner_type; null when REGISTERED |
| registration_date| date     | Required; used for Aging (e.g. > 3 years)               |
| created_at       | timestamp| Set on insert                                            |
| updated_at       | timestamp| Set on update                                            |

**Validation**: Assignment (ASSIGNED) requires `owner_type` and `owner_id`. Status transitions enforced in backend state machine.

### AssetLog (immutable)

| Field               | Type     | Constraints / Notes        |
|---------------------|----------|-----------------------------|
| id                  | UUID     | PK, generated               |
| asset_id            | UUID     | FK to Asset                 |
| action              | string   | e.g. STATUS_CHANGE, ASSIGN, CREATE |
| old_value           | string/JSON | Previous value (e.g. status or snapshot) |
| new_value           | string/JSON | New value                  |
| changed_by_user_id  | UUID     | FK to User                  |
| timestamp           | timestamp| Set on insert               |

**Rules**: No updates or deletes. Populated by TypeORM subscriber (or equivalent) on Asset changes.

### User

| Field    | Type   | Constraints / Notes   |
|----------|--------|------------------------|
| id       | UUID   | PK                     |
| email    | string | Unique, for login     |
| password_hash | string | Hashed                 |
| role     | enum   | ADMIN \| EMPLOYEE      |
| employee_id | UUID | Optional FK to Employee (when role=EMPLOYEE) |

### Department

| Field | Type   | Constraints / Notes |
|-------|--------|---------------------|
| id    | UUID   | PK                  |
| name  | string | Required            |

### Branch

| Field | Type   | Constraints / Notes |
|-------|--------|---------------------|
| id    | UUID   | PK                  |
| name  | string | Required            |

### Employee

| Field         | Type   | Constraints / Notes |
|---------------|--------|---------------------|
| id            | UUID   | PK                  |
| name          | string | Required            |
| department_id | UUID   | FK to Department    |
| branch_id     | UUID   | FK to Branch        |
| user_id       | UUID   | Optional FK to User (for login) |

## State Machine (Enforced in Backend)

- **REGISTERED** → ASSIGNED (requires `owner_type` and `owner_id`).
- **ASSIGNED** → IN_REPAIR | LOST | WRITTEN_OFF.
- **IN_REPAIR** → REGISTERED (return to pool); optionally IN_REPAIR → LOST | WRITTEN_OFF if needed.
- **LOST**, **WRITTEN_OFF**: Terminal. Reversal only via manual override with dedicated audit entry (per constitution).

## Seed Data

- **Mandatory**: At least one Department, one Branch, and one or more Employees (and optionally Users for login). Seed script runs as part of setup/migration.
