# Phase 2 - Data Fetching Optimization Slice

Date: 2026-04-03

## Objectives covered

- TanStack Query policy standardization
- 300ms debounced search on heavy list screens
- Server-side pagination and infinite loading (no eager full-dataset pull)
- Query prefetch for likely next page
- Reduced duplicate ad-hoc fetch logic on attendance reporting screens

## Implemented changes

### 1) Shared query policy layer

Added:
- `M-client/src/shared/config/queryPolicies.js`

Provides:
- `QUERY_STALE_TIMES`
- `QUERY_GC_TIMES`
- `withQueryPolicy` helper

### 2) Dashboard query tuning

Updated:
- `M-client/src/hooks/queries/useDashboardQueries.js`

Changes:
- explicit stale/gc by data type
- live dashboard policy for SPOC dashboard
- parallel API calls preserved with `Promise.all`

### 3) Attendance module query tuning

Updated:
- `M-client/src/modules/attendance/hooks/useAttendanceVerificationList.js`
- `M-client/src/modules/attendance/hooks/useGeoVerificationSubmissions.js`

Changes:
- explicit `staleTime`, `gcTime`
- `refetchOnWindowFocus: false`

### 4) SPOC Trainers search + cache policy

Updated:
- `M-client/src/portals/spoc/SpocTrainers.jsx`

Changes:
- replaced deferred search with 300ms debounced search
- query cache policy added (`staleTime`, `gcTime`)
- query key now includes debounced search term

### 5) SPOC Scheduler full-load removal

Updated:
- `M-client/src/portals/spoc/Scheduler.jsx`

Changes:
- replaced manual multi-page while-loop preloading with `useInfiniteQuery`
- schedule list now loads in pages (`limit=50`) and provides Load More UX
- trainer lookup changed to server-paginated fetch (`limit=250`) with debounced search
- query cache policy added for associations/live dashboard/schedules/trainers
- dashboard view no longer depends on preloaded schedule list to render

### 6) Admin attendance reporting screens

Updated:
- `M-client/src/portals/admin/TrainerActivity.jsx`
- `M-client/src/portals/admin/TrainerOverallAttendance.jsx`

Changes:
- replaced deferred search with 300ms debounced search
- unified page-fetch logic through shared local fetchers
- pagination metadata handling improved for legacy + v1 envelope shapes
- prefetch next page for smoother pagination navigation
- export now fetches paginated chunks (bounded max pages) instead of one unbounded full fetch

### 7) Large-data virtualization + stable row identity

Updated:
- `M-client/src/portals/admin/TrainerOverallAttendance.jsx`
- `M-client/src/portals/admin/TrainerActivity.jsx`
- `M-client/src/portals/spoc/SpocTrainers.jsx`

Changes:
- replaced AntD table rendering in overall attendance with TanStack Table + `react-window` list virtualization
- render path now draws only visible rows with overscan instead of mounting full page row DOM
- added stable row ID resolvers for table rows (removed index-based fallback keys)
- kept sorting/filter semantics and pagination behavior while reducing render cost for large datasets

## Validation

- `npm.cmd run arch:check` passed.
- `npm run build` in `M-client` passed (compile + typecheck + static generation).

## Remaining follow-up

1. Migrate remaining admin finance/complaint/document screens to the shared query policy.
2. Add domain query hooks for schedules and trainer activity to remove inline queryFns from portals.
3. Migrate remaining large tables (complaints/company drilldown/geo verification) to the same TanStack + virtualization pattern.
4. Move export workloads to backend job-based endpoints for very large data exports.
