# Phase 1 Architecture Audit (MBK Carrierz / Master V)

## Scope
- Audited active frontend + backend implementation under `M-client` and `M-server`.
- Focused on production flows: auth/role routing, onboarding, schedules, attendance, geo verification, documents, finance, complaints, and dashboard prefetch.

## Current Architecture Snapshot
- Frontend routing is in `M-client/app`, but most feature/business logic is in large portal files under `M-client/src/portals/*`.
- Backend is mostly route-heavy in `M-server/routes/*`; only trainers has begun module split under `M-server/modules/trainers/*`.
- API shape is mixed:
  - legacy family under `/api/*` (e.g. `/api/schedules`, `/api/attendance`)
  - partial v1 modular family under `/api/v1/trainers`
- Global portal prefetch (`/dashboard-data`) is used to warm role dashboards and prime client cache.

## Bottlenecks (Code-Backed)
1. Monolithic backend route files hold business logic directly.
- `M-server/routes/attendanceRoutes.js` (~161 KB)
- `M-server/routes/scheduleRoutes.js` (~88 KB)
- `M-server/routes/trainerRoutes.js` (~73 KB)

2. Duplicate attendance submission paths increase drift risk.
- `POST /attendance/check-in`
- `POST /attendance/check-out`
- `POST /attendance/submit` (one-shot)
- plus `manual`, `admin-upload`, and geo verify variants in same route file.

3. Schedule list fetch historically loaded full dataset in SPOC screens.
- `GET /schedules/all` had no paging contract for client.
- SPOC scheduler rendered full table and exported from in-memory list.

4. Heavy synchronous file/document pipeline in request lifecycle.
- `trainerDocumentRoutes.js` upload path performs hierarchy ensure + Drive upload + DB writes + cleanup inline before response.

5. Portal preload over-fetch.
- `PortalDataProvider` auto-warms `/dashboard-data`.
- `dashboardDataRoutes` full bundle previously loaded heavy resources (`/trainers`, `/schedules/all`, `/users`, etc.) even when only dashboard stats were needed.

6. Very large frontend portal components.
- `M-client/src/portals/spoc/TrainerAnalytics.jsx` (~85 KB)
- `M-client/src/portals/admin/TrainerProfile.jsx` (~75 KB)
- `M-client/src/portals/spoc/AttendanceVerification.jsx` (~70 KB)
- `M-client/src/portals/spoc/Scheduler.jsx` (~56 KB)

## Duplicate / Overlap Tracker (Phase 1)
- Attendance: check-in/check-out flow overlaps one-shot submit flow.
- Company onboarding/admin surfaces overlap in multiple route families (`companyRoutes`, `companyPortalRoutes`, `companyInviteRoutes`).
- PDF/doc handling mixes upload/generate/sync responsibilities in route handlers.
- Status vocabulary and casing still mixed (`pending`, `PENDING`, `Pending`, etc.) though normalization utility now exists.

## Unsafe Couplings
- Business rules mixed with transport concerns inside Express route handlers.
- Frontend route pages are mostly thin, but portal components still combine:
  - data orchestration
  - domain logic
  - rendering
  - export/PDF actions
- Dual client caching layers (`api` response cache + React Query) require careful boundaries to avoid stale or redundant behavior.

## Phase 1 Refactor Work Completed
1. Trainers v1 modular slice introduced and mounted.
- New: `M-server/modules/trainers/*`
- Mount: `router.use("/v1/trainers", trainerDirectoryV1Routes);`

2. Schedule read-path hardening + initial scale controls.
- `GET /schedules/all` now supports optional server pagination (`page`, `limit`) and SPOC company scoping.
- `GET /schedules/live-dashboard` now uses batched attendance lookup instead of per-schedule query pattern.

3. SPOC scheduler fetch behavior improved.
- Dashboard mode no longer loads full schedules/trainers unnecessarily.
- Schedule fetch now consumes paged `/schedules/all` contract.

4. Dashboard preload scope optimization.
- Added `scope=core` to `/dashboard-data` path.
- Frontend warm prefetch now requests core bundle only.
- Core mode returns dashboard-critical payload and avoids full cross-module resource prefetch by default.

## Recommended Best Next Step
**Next safe slice:** split attendance into canonical v1 read/write surface and deprecate one overlapping submit path.

Why this first:
- highest drift risk
- largest route file
- most production-critical flow (trainer check-in/out + geo evidence + verification)
- unlocks predictable status normalization and async doc/sync migration

## Guardrails for Next Slice
- Keep legacy endpoints as adapters during migration window.
- Add contract tests for:
  - check-in accepted path
  - check-out auto verification path
  - manual review fallback path
  - role authorization matrix
- Move Drive/PDF sync to queue-first status workflow (respond fast, process async).
