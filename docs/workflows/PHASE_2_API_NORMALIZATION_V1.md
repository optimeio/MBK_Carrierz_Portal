# Phase 2 - API Normalization (v1 Families + Legacy Adapters)

Date: 2026-04-03

## Implemented v1 route families

Mounted in `M-server/routes/index.mjs`:

- `/api/v1/auth/*` -> legacy `authRoutes` (adapter mount)
- `/api/v1/trainers/*` -> modular `modules/trainers` route
- `/api/v1/attendance/*` -> modular `modules/attendance` route
- `/api/v1/schedules/*` -> legacy `scheduleRoutes` (adapter mount)
- `/api/v1/documents/*` -> legacy `trainerDocumentRoutes` (adapter mount)
- `/api/v1/finance/*` -> legacy `financialRoutes` (adapter mount)
- `/api/v1/finance/salaries/*` -> legacy `salaryRoutes` (adapter mount)
- `/api/v1/complaints/*` -> legacy `complaintRoutes` (adapter mount)
- `/api/v1/chat/*` -> chat routes (`chat`, `messages`, `media`, `upload`) via v1 mounts
- `/api/v1/notifications/*` -> legacy `notificationRoutes` (adapter mount)

## Legacy compatibility

Legacy families remain mounted:
- `/api/auth/*`
- `/api/trainers/*`
- `/api/attendance/*`
- `/api/schedules/*`
- `/api/trainer-documents/*`
- `/api/financials/*`
- `/api/salaries/*`
- `/api/complaints/*`
- `/api/chat/*`
- `/api/notifications/*`

This keeps existing clients stable while v1 adoption rolls out incrementally.

## Standardized v1 response contract

Implemented middleware:
- `M-server/middleware/v1ResponseEnvelope.js`

All v1 routes now normalize JSON responses to:

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

Error responses are normalized to:

```json
{
  "success": false,
  "data": null,
  "error": {
    "message": "Request failed",
    "statusCode": 500,
    "details": null
  }
}
```

## Frontend compatibility update

Updated attendance module API parser:
- `M-client/src/modules/attendance/api/attendanceApi.js`

It now supports both:
- legacy payload shape (`{ success, data, pagination }`)
- v1 envelope payload shape (`{ success, data: { data, pagination }, error }`)

## Validation

- `node --check` passed:
  - `M-server/middleware/v1ResponseEnvelope.js`
  - `M-server/routes/index.mjs`
  - `M-client/src/modules/attendance/api/attendanceApi.js`
- `npm.cmd run arch:check` passed.

