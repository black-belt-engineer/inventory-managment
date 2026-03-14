# API Contract: Assets

**Base path**: `/api` (Nginx routes `/api/*` to backend)  
**Auth**: Bearer JWT required unless noted.

## Auth

### POST /api/auth/login

**Request**: `application/json`

```json
{ "email": "string", "password": "string" }
```

**Response**: `200`  
```json
{ "access_token": "string", "user": { "id": "uuid", "email": "string", "role": "ADMIN" | "EMPLOYEE" } }
```

**Errors**: `401` invalid credentials.

---

## Assets

### GET /api/assets

**Roles**: Admin (all assets); Employee (only assets where owner_type=EMPLOYEE and owner_id=current user's employee_id).

**Query**: Optional `status`, `category`, `ownerType` filters.

**Response**: `200`  
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "string",
      "type": "string",
      "category": "string",
      "serialNumber": "string",
      "currentStatus": "REGISTERED" | "ASSIGNED" | "IN_REPAIR" | "LOST" | "WRITTEN_OFF",
      "ownerType": "EMPLOYEE" | "DEPARTMENT" | "BRANCH" | null,
      "ownerId": "uuid" | null,
      "registrationDate": "YYYY-MM-DD",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ]
}
```

### GET /api/assets/:id

**Roles**: Admin (any); Employee (only if assigned to current user).

**Response**: `200` — same shape as single asset above; optionally include `log` (recent AssetLog entries) for detail page.

**Errors**: `403` not allowed, `404` not found.

### POST /api/assets

**Role**: Admin only.

**Request**: `application/json`

```json
{
  "name": "string",
  "type": "string",
  "category": "string",
  "serialNumber": "string"
}
```

**Response**: `201` — created asset (with `currentStatus: "REGISTERED"`, `registrationDate` set).

**Errors**: `400` validation (e.g. duplicate serial_number), `403` not Admin.

### PATCH /api/assets/:id/status

**Role**: Admin only.

**Request**: `application/json`

```json
{
  "status": "ASSIGNED" | "IN_REPAIR" | "LOST" | "WRITTEN_OFF",
  "ownerType": "EMPLOYEE" | "DEPARTMENT" | "BRANCH",  // required when status=ASSIGNED
  "ownerId": "uuid"                                    // required when status=ASSIGNED
}
```

**Response**: `200` — updated asset. Backend enforces state machine; invalid transitions return `400` with message.

**Errors**: `400` invalid transition or missing owner when ASSIGNED, `403`, `404`.

### DELETE /api/assets/:id

**Role**: Admin only.

**Response**: `204` no content. AssetLog MUST record deletion.

**Errors**: `403`, `404`.

---

## Asset Log (Audit)

### GET /api/assets/:id/log

**Roles**: Admin (any); Employee (only if asset assigned to current user).

**Response**: `200`  
```json
{
  "data": [
    {
      "id": "uuid",
      "action": "string",
      "oldValue": "string|object",
      "newValue": "string|object",
      "changedByUserId": "uuid",
      "timestamp": "ISO8601"
    }
  ]
}
```

---

## Risk (Aging)

### GET /api/risk/aging

**Role**: Admin (or as specified).

**Response**: `200` — list of assets where `registration_date` is older than 3 years, with same asset shape; optionally `registrationDate` and computed `ageYears`.

---

## QR Resolution

Frontend generates QR payload as URL: e.g. `{origin}/assets/{id}` or `{origin}/scan?asset={id}`.  
Scanner page decodes QR → extracts `id` → GET `/api/assets/:id` (or redirect to Asset Detail with `id`). No separate “resolve” endpoint required if asset detail is loaded by ID from path/query.
