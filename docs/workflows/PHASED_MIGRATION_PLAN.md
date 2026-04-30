# MBK Refactor Migration Workflow

Date: 2026-04-03
Owners: Platform + Feature teams
Status: In progress

## Objectives
- Increase frontend responsiveness on dense screens.
- Enforce domain boundaries across frontend and backend.
- Remove duplicate flows (attendance, onboarding, PDF paths) with zero production breakage.
- Keep compatibility adapters during phased cutover.

## Non-breaking rules
1. No endpoint removals until consumers are migrated and verified.
2. Additive changes first (`/api/v1/*`), then switch clients, then deprecate.
3. Every phase requires:
- build/syntax checks
- smoke test notes
- rollback note

## Phase roadmap

### Phase 0 - Freeze and map (completed)
- Locked active flows and endpoint contracts.
- Classified flows into Active / Duplicate / Legacy.
- Defined source-of-truth contract for attendance, onboarding, PDF, and status enums.

Artifacts:
- `docs/workflows/PHASE_1_FLOW_LOCK_BASELINE.md`
- `docs/workflows/PHASE_1_FLOW_TYPE_TRACKER.md`
- `docs/workflows/PHASE_1_SOURCE_OF_TRUTH_CONTRACT.md`

### Phase 1 - First high-impact safe slice (completed)
Goal: Reduce trainer-directory payload risk without breaking legacy flows.

Implemented:
- Added paginated trainer read module:
  - `M-server/modules/trainers/trainers.routes.js`
  - `M-server/modules/trainers/trainers.controller.js`
  - `M-server/modules/trainers/trainers.service.js`
  - `M-server/modules/trainers/trainers.repository.js`
  - `M-server/modules/trainers/trainers.schema.js`
  - `M-server/modules/trainers/trainers.types.js`
- Mounted additive versioned route:
  - `GET /api/v1/trainers` in `M-server/routes/index.mjs`
- Switched paginated trainer fetch path in frontend service:
  - `M-client/src/services/trainerService.js` (`fetchTrainersPage` -> `/v1/trainers`)
- Added compatibility for legacy accountant role token typo:
  - allow `accoundant` in `trainers.types.js`

Validation run:
- Frontend: `npm run build` in `M-client` passed.
- Backend: `node --check` on touched files passed.

Rollback:
- Remove `/v1/trainers` mount and switch `fetchTrainersPage` back to `/trainers`.

### Phase 2 - Attendance canonicalization (next)
Goal: Keep one canonical attendance workflow while preserving adapters.

Steps:
1. Extract attendance domain module under `M-server/modules/attendance/`.
2. Keep canonical paths:
- `/api/v1/attendance/check-in`
- `/api/v1/attendance/check-out`
- `/api/v1/attendance/:id/verify`
- `/api/v1/attendance/:id/verify-geo`
3. Keep `/api/attendance/submit` as compatibility adapter only.
4. Move Drive sync into async job queue for submit/check-in paths uniformly.
5. Add request/response DTO normalization for status casing.

Exit criteria:
- No direct heavy Drive upload on request path except minimal metadata writes.
- SPOC verification pages use one API contract.

### Phase 3 - Scheduling and list scalability
Goal: Prevent full-dataset queries.

Steps:
1. Replace `/schedules/all` full fetch with paginated/filterable endpoint in `v1`.
2. Remove disabled company filter test block and enforce tenancy filtering.
3. Update scheduler and analytics pages to server-side pagination/filtering.
4. Add DB indexes for common filters (companyId, trainerId, scheduledDate, status).

Exit criteria:
- No full schedule load in portal paths.
- SPOC pages stay responsive on large datasets.

### Phase 4 - Onboarding flow consolidation
Goal: One canonical company onboarding path.

Steps:
1. Canonicalize to `/api/company-invite/*` and `/verify-account`.
2. Convert `/api/auth/complete-company-onboarding` into adapter/deprecation wrapper.
3. Remove duplicate frontend onboarding entry (`/company-onboarding/:token`) after telemetry confirms no usage.

Exit criteria:
- One invite lifecycle implementation.
- No duplicate token semantics.

### Phase 5 - PDF/upload/sync isolation
Goal: Split upload, generation, sync concerns cleanly.

Steps:
1. Define document pipeline states: `uploaded -> processing -> synced | failed`.
2. Route heavy PDF generation and Drive sync through jobs/workers.
3. Keep server-authoritative docs (NDA, auditable reports) distinct from browser-export docs.

Exit criteria:
- Stable async processing with retry and observability.
- Fast request-response time for upload endpoints.

### Phase 6 - Frontend modularization and dense-screen decomposition
Goal: isolate domains and minimize rerender surface.

Steps:
1. Move portal-heavy logic into `src/modules/<domain>/` structure.
2. Keep `app/` routes as thin wrappers only.
3. Decompose large pages (`TrainerAnalytics`, `TrainerSchedule`, `AttendanceVerification`, `TrainerDocuments`, `Scheduler`) into smaller memo-safe components.
4. Standardize query keys/staleTime/gcTime per domain.

Exit criteria:
- No business logic in page files.
- Predictable module boundaries and safer parallel development.

## Immediate known risks
1. Several screens still call legacy full-list endpoints (`/trainers`, `/schedules/all`).
2. Dashboard bundle prefetch still loads broad resource maps, including large collections.
3. Attendance route file remains very large and mixes transport, business rules, and storage side effects.
4. Duplicate company onboarding paths still exist (canonical + auth legacy).

## Reporting format per phase
- What changed
- Why performance improves
- Risk reduced
- Validation evidence
- Rollback path
