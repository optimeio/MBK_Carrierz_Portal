# Phase 4 - Main Thread Optimization Slice

Date: 2026-04-03

## Objectives covered

- Break long synchronous JS tasks into chunks
- Use `requestIdleCallback` (with fallback) for low-priority heavy work
- Offload export row transformation to Web Worker for Scheduler
- Reduce export-time UI blocking on large datasets

## Implemented changes

### 1) Shared main-thread utility layer

Added:
- `M-client/src/shared/lib/mainThread.js`

Provides:
- `runOnIdle`
- `yieldToMainThread`
- `mapInBatches`

Purpose:
- Split expensive loops across frames/idle slices
- Keep interaction thread responsive while processing large arrays

### 2) Scheduler export worker offload

Added:
- `M-client/src/portals/spoc/scheduler/schedulerExportTransforms.js`
- `M-client/src/portals/spoc/scheduler/schedulerExport.worker.js`
- `M-client/src/portals/spoc/scheduler/useSchedulerExportWorker.js`

Updated:
- `M-client/src/portals/spoc/Scheduler.jsx`

Changes:
- Export row transformation (`live/list`, `excel/pdf`) moved to worker path
- Added graceful fallback to batched main-thread transform if worker is unavailable
- `writeFile` / `doc.save` execution deferred using `runOnIdle`

### 3) Attendance export loop chunking

Updated:
- `M-client/src/portals/admin/TrainerActivity.jsx`
- `M-client/src/portals/admin/TrainerOverallAttendance.jsx`

Changes:
- Replaced direct `.map(...)` over large export arrays with `mapInBatches(...)`
- Deferred final save (`XLSX.writeFile`, `doc.save`) through `runOnIdle`

## Existing worker usage retained

- Trainer schedule processing already uses a dedicated worker:
  - `M-client/src/portals/trainer/TrainerSchedule/scheduleProcessing.worker.js`
  - `M-client/src/portals/trainer/TrainerSchedule/useScheduleProcessor.js`

## Validation

- `npm run build` passed in `M-client`
- `npm.cmd run arch:check` passed

## Next follow-up

1. Add progress UI for very large exports (e.g., 10k+ rows) to improve user feedback.
2. Consider moving XLSX/PDF generation itself to worker-compatible pipeline where library support allows.
3. Apply `mapInBatches` to any remaining heavy client transforms in analytics/reporting pages.
