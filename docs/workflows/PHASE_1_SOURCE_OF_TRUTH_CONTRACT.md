# Phase 1 - Source of Truth Contract

Date: 2026-04-03
Goal: Remove behavior drift by defining one canonical source of truth per feature.

## 1) Canonical feature ownership

| Feature | Canonical source of truth | Compatibility allowed (temporary) | Deprecated target |
|---|---|---|---|
| Attendance workflow | `POST /api/attendance/check-in` + `POST /api/attendance/check-out` + SPOC verify endpoints | `POST /api/attendance/submit` stays as adapter path only | One-shot submit as primary UX path |
| Company onboarding | `/api/company-invite/*` APIs + frontend `/verify-account?token=...` | `/api/auth/verify-token/:token`, `/api/auth/complete-company-onboarding`, `/company-onboarding/:token` | Dual onboarding surfaces and auth-based invite completion |
| PDF handling | Split by concern: upload, generate, sync (sections 4.1-4.3) | Existing browser exports can continue | Mixed undocumented PDF behavior |
| Status values | Central normalized enums (section 5) | Legacy value aliases via mapping | Mixed case and duplicate semantic states |

## 2) Attendance - one primary API flow

### Canonical flow
1. Trainer starts session: `POST /api/attendance/check-in`
2. Trainer completes session: `POST /api/attendance/check-out`
3. SPOC verifies check-in: `PUT /api/attendance/:id/verify`
4. SPOC verifies geo/check-out: `PUT /api/attendance/:id/verify-geo`

### Canonical read surfaces
- `GET /api/attendance/pending`
- `GET /api/attendance/:id/details`
- `GET /api/attendance/:id/export-excel`

### Compatibility rule
- `POST /api/attendance/submit` is **compatibility adapter only**.
- New frontend features must not use `/attendance/submit` as default primary path.

### Canonical attendance state fields
- `verificationStatus` (check-in approval)
- `geoVerificationStatus` (check-out geo approval)
- `finalStatus` (day completion state)
- `status` (presence state)

## 3) Company onboarding - one canonical invite flow

### Canonical APIs
1. SuperAdmin create invite: `POST /api/company-invite`
2. Token validate: `GET /api/company-invite/:token` (or `/validate/:token` alias)
3. Complete onboarding: `POST /api/company-invite/complete`

### Canonical frontend surface
- `/verify-account?token=<invite-token>`

### Compatibility rule
- Keep these only as transition shims until cutover complete:
  - `GET /api/auth/verify-token/:token`
  - `POST /api/auth/complete-company-onboarding`
  - `/company-onboarding/:token`

### Canonical ownership
- Invite lifecycle logic lives in `M-server/routes/companyInviteRoutes.js`

## 4) PDF - split source of truth by concern

### 4.1 Upload source of truth
- Attendance evidence upload: multipart file fields on attendance endpoints (`attendancePdf`, etc.)
- Trainer document uploads: `POST /api/trainer-documents/upload`

### 4.2 Generate source of truth
- **Server-authoritative generated PDFs**:
  - NDA agreement generation (`generateNdaPdf` + trainer route sync)
- **Client-export PDFs (non-authoritative exports)**:
  - Reports such as day details/scheduler/activity/overall attendance/payslip

Rule:
- If a PDF must be auditable/replayable later, generation must be server-authoritative and persisted.

### 4.3 Sync source of truth
- Attendance file sync pipeline:
  - `queueStoredAttendanceDriveSync`
  - `syncStoredAttendanceFilesToDrive`
- NDA sync pipeline:
  - `syncTrainerNdaAgreementPdfToDrive`

Rule:
- Persisted document links in DB are the truth for retrieval (`attendancePdfUrl`, NDA document fields, etc.).

## 5) Canonical enum set (normalization contract)

All write paths should normalize incoming values to these canonical values.

| Domain | Field | Canonical values | Legacy aliases accepted -> canonical |
|---|---|---|---|
| Attendance | `verificationStatus` | `pending`, `approved`, `rejected` | `Pending/PENDING` -> `pending`, `Approved/APPROVED` -> `approved`, `Rejected/REJECTED` -> `rejected` |
| Attendance | `geoVerificationStatus` | `pending`, `approved`, `rejected` | same mapping as above |
| Attendance | `finalStatus` | `PENDING`, `COMPLETED` | `pending` -> `PENDING`, `completed` -> `COMPLETED` |
| Attendance | `status` | `Pending`, `Present`, `Absent` | `PRESENT` -> `Present`, `ABSENT` -> `Absent` |
| Schedule | `status` | `scheduled`, `inprogress`, `completed`, `cancelled` | `ASSIGNED` -> `scheduled`, `IN_PROGRESS` -> `inprogress`, `COMPLETED` -> `completed`, `CANCELLED` -> `cancelled` |
| Trainer | `registrationStatus` | `pending`, `under_review`, `approved` | `UNDER_REVIEW` -> `under_review`, `APPROVED` -> `approved` |
| Trainer | `verificationStatus` | `NOT_SUBMITTED`, `PENDING`, `VERIFIED`, `REJECTED` | `APPROVED` -> `VERIFIED` |
| Trainer | `status` | `PENDING`, `APPROVED`, `REJECTED` | lowercase variants normalize to uppercase |
| Trainer Document | `verificationStatus` | `PENDING`, `APPROVED`, `REJECTED` | title/lowercase normalize to uppercase |
| Complaint | `status` | `Open`, `In Progress`, `Resolved`, `Closed` | lowercase/title-case variants normalize to canonical title-case |
| Salary | `status` | `Pending`, `Processing`, `Paid` | lowercase/title variants normalize to canonical title-case |
| Financial Record | `status` | `Pending`, `Processing`, `Success`, `Failed` | lowercase/title variants normalize to canonical title-case |

## 6) Enforcement rules for refactor phases

1. New code must call canonical APIs from sections 2-4.
2. Compatibility endpoints remain, but must delegate to canonical logic internally.
3. Any endpoint returning non-canonical status casing must normalize before response serialization.
4. Remove deprecated paths only after telemetry confirms no active consumers.

## 7) Immediate no-drift actions

1. Frontend service layer: route all attendance submissions through check-in/check-out path by default.
2. Invite emails and links: standardize to `/verify-account?token=...`.
3. Add status normalizer utility in backend shared layer and apply before DB writes.
4. Mark adapter endpoints with deprecation comments and migration target date in code.
