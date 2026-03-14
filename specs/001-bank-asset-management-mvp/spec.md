# Feature Specification: Bank Office Asset Management MVP

**Feature Branch**: `001-bank-asset-management-mvp`  
**Created**: 2025-03-14  
**Status**: Draft  
**Input**: User description: Define the technical specification for the Bank Office Asset Management MVP (data model, status machine, logic constraints, QR strategy, tech stack, risk analysis).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin Registers and Manages Assets (Priority: P1)

An admin logs in and registers new assets (name, type, category, serial number), assigns them to employees, updates status along the lifecycle (e.g. to IN_REPAIR or WRITTEN_OFF), and can delete assets when required. Only admins can create or delete assets.

**Why this priority**: Core value is tracking what the bank owns and who is responsible; without registration and lifecycle management there is no product.

**Independent Test**: Admin can create an asset, change its status through allowed transitions, assign it to an employee, and view the full list; can delete an asset. All actions are recorded in an immutable audit log.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they create a new asset with name, type, category, and serial number, **Then** the asset is stored with status REGISTERED and an audit log entry is created.
2. **Given** an asset is REGISTERED, **When** the admin assigns it to an employee, **Then** the asset status becomes ASSIGNED, current_owner_id is set, and the change is logged.
3. **Given** an asset is ASSIGNED or IN_REPAIR, **When** the admin marks it WRITTEN_OFF or LOST, **Then** the status is updated and logged; the asset cannot later move back to ACTIVE/REGISTERED without a manual override and audit entry.
4. **Given** an admin is logged in, **When** they delete an asset, **Then** the asset is removed from active use and the deletion is recorded in the audit log.
5. **Given** a user with role Employee, **When** they attempt to create or delete an asset, **Then** the system denies the operation.

---

### User Story 2 - Employee Views Assigned Assets and Scans QR (Priority: P2)

An employee logs in and sees only the assets currently assigned to them. They can open a mobile-friendly “Scan” view, scan a QR code on or near an asset, and be taken directly to that asset’s detail page.

**Why this priority**: Employees need to verify and access their equipment quickly; QR scanning is the primary field workflow.

**Independent Test**: Employee sees only their assigned assets; scanning a QR code for an asset opens the correct asset detail page on the device.

**Acceptance Scenarios**:

1. **Given** an employee is logged in, **When** they open the asset list, **Then** they see only assets where current_owner_id matches their identity.
2. **Given** an employee has the Scan view open, **When** they scan a QR code that was generated for a specific asset, **Then** the system resolves the code and displays that asset’s detail page.
3. **Given** an employee scans a QR code for an asset not assigned to them, **Then** the system either shows the detail in read-only form or denies access per policy (visibility rules apply).
4. **Given** any user on a mobile device, **When** they use the Scan view, **Then** the interface is usable and accessible on that device.

---

### User Story 3 - System Enforces Status Lifecycle and Audit (Priority: P1)

The system enforces strict status transitions: REGISTERED → ASSIGNED → IN_REPAIR → WRITTEN_OFF or LOST. Assignment is only allowed from REGISTERED. Every status change and key action is recorded in an immutable audit log (action, old value, new value, user, timestamp).

**Why this priority**: Prevents invalid state changes and ensures accountability; aligns with constitution (immutable audit, RBAC).

**Independent Test**: Only valid transitions succeed; invalid transitions are rejected; each change produces one immutable audit log entry.

**Acceptance Scenarios**:

1. **Given** an asset is REGISTERED, **When** an admin assigns it to an employee, **Then** status becomes ASSIGNED.
2. **Given** an asset is not REGISTERED, **When** an admin attempts to assign it, **Then** the system rejects the operation.
3. **Given** an asset is ASSIGNED or IN_REPAIR, **When** an admin changes status to IN_REPAIR, WRITTEN_OFF, or LOST as allowed, **Then** the transition succeeds and an audit log entry is created with action, old_value, new_value, user_id, and timestamp.
4. **Given** an asset is WRITTEN_OFF or LOST, **When** a user attempts to move it back to ACTIVE/REGISTERED without a manual override and audit entry, **Then** the system rejects the transition.

---

### User Story 4 - Risk Analysis Flags Aging Assets (Priority: P3)

The system identifies “Aging” assets (e.g. registration date older than 3 years) and surfaces them so staff can plan maintenance or replacement.

**Why this priority**: Adds proactive value for planning; can be delivered after core CRUD and status machine.

**Independent Test**: Assets with registration_date older than 3 years are flagged as Aging; this is visible where the product exposes risk or reporting.

**Acceptance Scenarios**:

1. **Given** an asset has a registration date more than 3 years ago, **When** risk or reporting is viewed, **Then** that asset is flagged as Aging.
2. **Given** an asset was registered less than 3 years ago, **When** risk or reporting is viewed, **Then** it is not flagged as Aging.

---

### Edge Cases

- What happens when a user scans a QR code that was generated for an asset that has since been deleted? System shows a clear “not found” or “no longer available” message.
- How does the system handle two admins changing the same asset’s status at once? State is updated consistently; last valid transition wins or the second request is rejected with a conflict message.
- What happens when an employee is deprovisioned? Policy for reassigning or revoking their assets (e.g. bulk reassign by admin) should be defined; audit log records reassignment.
- How does the system behave if the same serial number is registered twice? System rejects duplicate serial numbers for active assets or clearly marks one as superseded per business rule.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST support two roles: Admin and Employee; access to operations MUST be enforced by role.
- **FR-002**: System MUST allow Admins to create assets with at least: name, type, category, serial_number; each new asset MUST start in status REGISTERED.
- **FR-003**: System MUST allow only Admins to create and delete assets; Employees MUST NOT create or delete assets.
- **FR-004**: System MUST enforce that an asset can be ASSIGNED only when its current status is REGISTERED.
- **FR-005**: System MUST support status transitions: REGISTERED → ASSIGNED; ASSIGNED → IN_REPAIR; IN_REPAIR → ASSIGNED, WRITTEN_OFF, or LOST; ASSIGNED → WRITTEN_OFF or LOST. Transitions from WRITTEN_OFF or LOST back to REGISTERED/ACTIVE MUST require a manual override and a dedicated audit entry.
- **FR-006**: System MUST record every status change and key action in an immutable audit log with: action, old_value, new_value, user_id, timestamp; log entries MUST NOT be editable or deletable.
- **FR-007**: System MUST restrict Employees to viewing only assets where current_owner_id matches the logged-in employee.
- **FR-008**: System MUST provide a way to generate a QR code per asset such that scanning the code opens that asset’s detail page (or a resolved view of it).
- **FR-009**: System MUST resolve scanned QR codes to the correct asset and display the asset detail page; resolution MUST work in a mobile-friendly context.
- **FR-010**: System MUST authenticate users and maintain session by role (Admin vs Employee); sensitive data (e.g. serial numbers, employee identifiers) MUST be accessible only per RBAC.
- **FR-011**: System MUST flag assets as “Aging” when their registration date is older than 3 years, and expose this in a risk or reporting context.

### Key Entities

- **Asset**: Represents a physical or logical item tracked by the bank. Key attributes: name, type, category, serial_number, current_status, current_owner_id (reference to user/employee), registration_date. Status values include REGISTERED, ASSIGNED, IN_REPAIR, WRITTEN_OFF, LOST.
- **AssetLog**: Immutable audit record for an action on an asset. Key attributes: action, old_value, new_value, user_id, timestamp. Used for compliance and traceability; no updates or deletes.
- **User (actor)**: Identity with a role (Admin or Employee); used for auth, RBAC, and audit (user_id in AssetLog).

## Assumptions

- Backend and frontend implementation will follow the project constitution (Nest.js, TypeScript, PostgreSQL; Clean Architecture, Library-First).
- Authentication will be token-based with Admin and Employee roles; exact mechanism (e.g. JWT) is an implementation detail.
- Frontend will include a desktop-oriented view for admins and a mobile-friendly Scan view for QR resolution; technology choice (e.g. React or Next.js) aligns with project standards.
- “Manual override” for WRITTEN_OFF/LOST → active state is an explicit admin action with a reason, recorded in the audit log.
- QR codes are generated and resolved within the application (no dependency on external QR service for core behavior).
- Risk analysis for Aging assets is a first version (e.g. registration_date > 3 years); additional risk rules may be added later.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Admins can register an asset and complete one full lifecycle (REGISTERED → ASSIGNED → IN_REPAIR → WRITTEN_OFF) in under 2 minutes.
- **SC-002**: Employees can open the Scan view and reach the correct asset detail page via QR scan in under 10 seconds on a typical mobile device.
- **SC-003**: 100% of status changes and create/delete operations produce exactly one immutable audit log entry with the required fields.
- **SC-004**: Employees see zero assets that are not assigned to them when viewing the asset list.
- **SC-005**: All assets with registration date older than 3 years are correctly flagged as Aging in the risk/reporting view.
- **SC-006**: Invalid status transitions (e.g. ASSIGNED from IN_REPAIR without going through REGISTERED) are rejected by the system with a clear message.
