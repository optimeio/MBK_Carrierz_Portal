# Phase 1 - Flow Lock Baseline

Date locked: 2026-04-03
Scope: Freeze current live behavior before refactor.

## How to use this baseline
- Treat every route and endpoint below as contract.
- Refactor can change internals, but must preserve input/output behavior.
- Any intentional contract change must be listed in a migration note first.

## Priority active flows

### 1) Auth and role routing (active)
Frontend routes and guards:
- Public routes: `/`, `/login`, `/signup`, `/forgot-password`, `/trainer-signup`, `/verify-account`, `/verify-email`
- Protected prefixes: `/dashboard`, `/trainer`, `/spoc`, `/accountant`, `/chat`
- Middleware and guards:
  - `M-client/middleware.mjs`
  - `M-client/app/Providers.jsx`
  - `M-client/src/utils/authRoles.js`
  - `M-client/src/features/auth/components/RoleBasedRedirect.jsx`

Backend auth endpoints:
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `POST /api/auth/refresh-token`
- `POST /api/auth/logout`
- `GET /api/auth/verify-email/:token`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/trainer-reg-init`
- `POST /api/auth/verify-registration-otp`
- `GET /api/auth/verify-token/:token`
- `POST /api/auth/complete-company-onboarding`

Lock notes:
- Role normalization maps legacy roles into `SuperAdmin`, `SPOCAdmin`, `Trainer`.
- Middleware access control depends on session hint cookies plus `portal_role`.

### 2) Trainer onboarding (active)
Frontend routes/components:
- `/trainer-signup`
- `/trainer-signup/[stepSlug]`
- `/verify-email`
- `/verify-account`
- Main UI: `M-client/src/features/auth/pages/TrainerRegistration.jsx`

Backend onboarding endpoints:
- `POST /api/auth/trainer-reg-init`
- `POST /api/auth/verify-registration-otp`
- `POST /api/trainers/register`
- `POST /api/trainers/create-step1`
- `POST /api/trainers/update-step2`
- `POST /api/trainers/update-step3`
- `POST /api/trainers/submit`
- `POST /api/trainers/save-step`
- `GET /api/trainers/progress`
- `POST /api/trainers/submit-registration`
- `POST /api/trainer-documents/upload`
- `PUT /api/trainer-documents/submit-verification`
- `PUT /api/trainer-documents/trainer/:trainerId/status`

Lock notes:
- Onboarding and verification state transitions must stay compatible with current status workflow.
- Document upload field contracts and verification statuses must remain stable.

### 3) SPOC scheduling (active)
Frontend routes/components:
- `/spoc/schedule`
- `/spoc/trainers/[id]/analytics`
- Service calls: `M-client/src/services/scheduleService.js`

Backend schedule endpoints:
- `POST /api/schedules/create`
- `POST /api/schedules/bulk-create`
- `POST /api/schedules/bulk-upload`
- `GET /api/schedules/all`
- `GET /api/schedules/live-dashboard`
- `GET /api/schedules/days`
- `GET /api/schedules/trainer/:trainerId`
- `GET /api/schedules/:id`
- `PUT /api/schedules/:id/assign`
- `PUT /api/schedules/:id`
- `DELETE /api/schedules/:id`
- `GET /api/schedules/associations/all`

### 4) Trainer attendance check-in/check-out (active)
Frontend routes/components:
- `/trainer/schedule`
- Check-in and check-out implemented in `M-client/src/portals/trainer/TrainerSchedule.jsx`
- SPOC review page: `/spoc/attendance`

Backend attendance endpoints:
- `POST /api/attendance/check-in`
- `POST /api/attendance/check-out`
- `POST /api/upload-image`
- `GET /api/attendance/pending`
- `GET /api/attendance/:id/details`
- `PUT /api/attendance/:id/verify`
- `GET /api/attendance/:id/export-excel`
- `POST /api/attendance/submit` (alternate one-shot flow)

Lock notes:
- Check-in approval gate before check-out is enforced in backend.
- Geo image completeness rules and verification behavior are part of contract.

### 5) Geo verification (active)
Frontend routes/components:
- `/spoc/geo-verification`
- `M-client/src/portals/spoc/GeoTagVerification.jsx`

Backend endpoints:
- `GET /api/attendance` with geo verification filtering (`view=geo-verification`)
- `PUT /api/attendance/:id/verify-geo`
- `POST /api/upload-image`

### 6) Trainer documents (active)
Frontend routes/components:
- `/dashboard/documents`
- Admin verification UI: `M-client/src/portals/admin/TrainerDocuments.jsx`
- Upload and verification also tied to trainer onboarding flow

Backend endpoints:
- `POST /api/trainer-documents/upload`
- `GET /api/trainer-documents/my-documents`
- `GET /api/trainer-documents/trainer/:trainerId`
- `PUT /api/trainer-documents/:id/verify`
- `POST /api/trainer-documents/trainer/:trainerId/approach`
- `PUT /api/trainer-documents/trainer/:trainerId/move-to-review`
- `PUT /api/trainer-documents/submit-verification`
- `PUT /api/trainer-documents/trainer/:trainerId/status`

### 7) Salary and finance (active with partial mock surfaces)
Frontend routes/components:
- `/dashboard/salary`
- `/dashboard/financial` (redirects to salary financial view)
- Salary UI calls in `M-client/src/portals/admin/SalaryCalculation.jsx`

Backend endpoints:
- `GET /api/salaries`
- `POST /api/salaries/calculate`
- `POST /api/salaries/pay/:id`
- `PUT /api/salaries/rate/:trainerId`

Lock notes:
- Docs indicate some finance/report pages are partially placeholder; preserve current outputs while refactoring.

### 8) Complaints (active)
Frontend routes/components:
- `/dashboard/complaints`
- `/dashboard/complaints/[id]`
- `/spoc/complaints`
- `/trainer/complaints`

Backend endpoints:
- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/:id`
- `PUT /api/complaints/:id`

### 9) PDF generation/upload/sync (active, mixed server and browser flows)
Primary active backend flows:
- Attendance evidence PDF upload and storage via check-in (`/api/attendance/check-in`)
- Alternate attendance upload via one-shot submit (`/api/attendance/submit`)
- NDA agreement PDF generation and Drive sync during trainer verification lifecycle

Primary sync/storage mechanisms:
- `queueStoredAttendanceDriveSync`
- `syncStoredAttendanceFilesToDrive`
- Static access aliases: `/uploads/*` and `/api/uploads/*`

Browser generated PDF exports (client-side, not server persisted by default):
- Day details report
- SPOC schedule exports
- Admin trainer activity report
- Admin overall attendance report
- Salary payslip export

Reference audits:
- `docs/PDF_WORKFLOW_AUDIT.md`
- `docs/training-platform-drive-architecture.md`

## Known route parity gaps to track during refactor
These appear in docs/components but are not all present as Next app page routes today.
- `trainer/profile` and `trainer/pay-slips` route parity needs verification in current app router.
- `accouNDAnt/*` naming in docs/components differs from current `accountant/*` route folder.
- Some documented document pages for SPOC/accountant are not obvious in current app page tree.

## Freeze rules for Phase 1
- Do not rename existing public route paths or API endpoint paths listed above.
- Do not change required multipart field names used by attendance/doc upload flows.
- Do not change role normalization semantics without migration mapping.
- Preserve Drive sync side effects and status transitions.
- If a contract must change, add compatibility fallback and migration note first.
