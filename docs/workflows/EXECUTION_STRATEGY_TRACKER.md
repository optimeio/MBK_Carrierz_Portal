# MBK Execution Strategy Tracker

## Goal
Refactor incrementally with highest impact first while preserving production behavior and keeping legacy compatibility adapters in place.

## Execution Order
1. Audit current codebase and freeze active flows.
2. Identify bottlenecks, duplicates, and unsafe couplings.
3. Lock target architecture and canonical flow ownership.
4. Refactor in small slices (no full rewrite).
5. Start with highest-impact slices:
   - large tables
   - data fetching
   - attendance flow
6. Continue with:
   - scheduler decomposition
   - PDF/upload/sync separation
   - UI standardization
7. Preserve backward compatibility through explicit adapters/deprecation headers.

## Current Status

### Phase A: Large Tables
- Completed:
  - Admin trainer list virtualized table and infinite loading.
  - SPOC trainers table virtualization.
  - Attendance verification list virtualization.
  - Overall attendance virtualization.
  - Overscan tuning for lower active DOM.
- Next:
  - complaint list virtualization parity.
  - scheduler list virtualization pass.

### Phase B: Data Fetching
- Completed:
  - TanStack Query usage expanded on heavy screens.
  - Debounced search (300ms) on high-churn list pages.
  - key list fetches paginated server-side.
  - parallel fetch paths in dashboard and portal bundle warmup.
  - finance reporting now uses domain query hooks with server-side pagination + filter-safe query keys.
  - complaint list moved to `src/modules/complaints` with query options + next-page prefetch.
  - trainer activity moved to attendance domain query hooks with adapter-safe `/attendance` pagination.
  - trainer overall attendance moved to attendance domain query options + next-page prefetch.
  - attendance verification query hooks now expose reusable query options and next-page prefetch.
  - geo verification hook now exposes reusable infinite-query options/key builder for parity.
  - GeoTag verification page now uses reusable geo query options for adjacent-tab prefetch to reduce switch latency.
- Next:
  - remove remaining ad-hoc fetches in legacy pages.
  - prefetch high-probability next-route queries with queryClient.

### Phase C: Attendance Canonicalization
- Completed:
  - canonical flow locked:
    - `/attendance/check-in`
    - `/attendance/check-out`
    - `/attendance/:id/verify`
  - legacy endpoint adapter:
    - `/attendance/submit` executes canonical steps and returns adapter metadata.
  - geotag checkout auto-verification pipeline active with manual-review fallback.
  - admin trainer activity list now uses reusable attendance module query options and prefetch.
- Next:
  - migrate remaining legacy callers to canonical endpoints.
  - add adapter telemetry dashboard for deprecation cutoff.

### Phase D: Scheduler
- Completed:
  - initial decomposition and query-driven loading in trainer/spoc scheduler surfaces.
- Next:
  - split remaining dense scheduler UI chunks.
  - isolate bulk upload modal, calendar/day detail, and assignment workflows into dedicated module folders.

### Phase E: PDF / Upload / Drive
- Completed:
  - async-ready queue integration for heavy file workflows.
  - drive sync decoupled from request path in core attendance flows.
- Next:
  - unify all PDF generation paths behind one document service API.
  - move remaining report-generation hotspots to background jobs.

### Phase F: UI System
- Completed:
  - shared lightweight UI primitives introduced and used on core pages.
  - skeleton and dialog consistency improved in high-traffic views.
- Next:
  - replace remaining mixed Ant/legacy-heavy components on dense role dashboards.

## Backward Compatibility Policy
- Keep legacy routes active only behind adapter/deprecation metadata.
- Every legacy response must return canonical replacement route information.
- Do not remove adapters until:
  - zero adapter traffic for two full release cycles, and
  - migration verification is complete for all role-based surfaces.

## Active Workstream Priority (Now)
1. complaint and reporting table parity (virtualization + server pagination).
2. legacy fetch replacement with query hooks in remaining admin/spoc pages.
3. canonical attendance endpoint adoption in all frontend callers.
4. migrate remaining finance consumers to `/api/v1/finance` adapter-safe payloads.
### Phase G: Backend Modularization
- Completed:
  - new complaint module scaffolding added:
    - routes
    - controller
    - service
    - repository
    - schema
    - types
  - `/api/v1/complaints` now mounts modular complaint routes.
  - legacy `/complaints` handlers now delegate into the complaints service layer.
  - schedules module scaffolding added and legacy `/schedules/all` now delegates into modular controller/service/repository flow.
  - legacy `/schedules/live-dashboard` now delegates to modular schedules controller/service/repository.
  - legacy `/schedules/days` now delegates to modular schedules controller/service/repository with raw array payload compatibility preserved.
  - schedule `/days` parity unit tests added for day-slot mapping and attendance document status composition.
  - legacy `/schedules/trainer/:trainerId` now delegates to modular schedules controller/service/repository with cache behavior preserved.
  - schedule `/trainer/:trainerId` parity unit tests added for attendance merge, status derivation, and compatibility defaults.
- Next:
  - migrate any remaining complaint-side edge handlers to module controllers if added later.
  - continue extracting additional schedules endpoints into modules/schedules after `/trainer/:trainerId` parity soak.
  - extract documents/notifications route families in the same pattern.
