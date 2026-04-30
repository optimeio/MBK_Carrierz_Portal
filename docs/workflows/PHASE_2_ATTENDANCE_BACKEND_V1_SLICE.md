# Phase 2 - Attendance Backend V1 Slice

Date: 2026-04-03  
Scope: Introduce a modular attendance backend slice without breaking legacy `/api/attendance/*`.

## What was added

New module files:
- `M-server/modules/attendance/attendance.routes.js`
- `M-server/modules/attendance/attendance.controller.js`
- `M-server/modules/attendance/attendance.service.js`
- `M-server/modules/attendance/attendance.repository.js`
- `M-server/modules/attendance/attendance.schema.js`
- `M-server/modules/attendance/attendance.types.js`

New route family wiring:
- `M-server/routes/index.mjs` now mounts:
  - `/api/v1/attendance/*` (new modular slice)
  - `/api/attendance/*` (legacy unchanged)

## Endpoints in this v1 slice

- `GET /api/v1/attendance`
  - Supports `page`, `limit`, `search`, `verificationStatus`, `geoVerificationStatus`, `view=geo-verification`, `startDate`, `endDate`.
- `GET /api/v1/attendance/:id/details`
- `PUT /api/v1/attendance/:id/verify`

## Why this step is low-risk

- Legacy attendance routes remain mounted and untouched.
- New v1 module is additive, so existing clients continue to work.
- Query behavior and response shape for list/details are aligned with the legacy API.
- Verification path keeps core status update behavior and cache invalidation.

## Current limitation

- Legacy verify side effects (Drive document sync helpers and notification fan-out in legacy route internals) are not fully moved into the v1 module yet.
- Because of that, frontend traffic should stay on `/api/attendance/*` until verify side effects are extracted into shared services and reused by `/api/v1/attendance/:id/verify`.

## Validation

- Syntax checks passed:
  - `node --check` on all new attendance module files and `M-server/routes/index.mjs`
- Frontend build passed:
  - `npm run build` in `M-client`
- Frontend attendance module read paths now use v1:
  - `GET /api/v1/attendance`
  - `GET /api/v1/attendance/:id/details`
  - Verify remains on legacy `/api/attendance/:id/verify` temporarily for side-effect parity safety.

## Next migration step

Extract verify side effects from `M-server/routes/attendanceRoutes.js` into shared attendance services:
- Drive sync status update
- schedule document verification updates
- realtime event emission
- trainer/admin notification fan-out

Then switch frontend attendance module API calls from `/api/attendance/*` to `/api/v1/attendance/*`.
