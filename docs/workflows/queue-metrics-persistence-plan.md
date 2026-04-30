# Queue Metrics Persistence / Export Plan (Internal Only)

## Scope
- Keep existing internal snapshots unchanged:
  - `GET /api/internal/metrics/queues`
  - `GET /api/internal/metrics/queues/file-workflow`
- Keep debug gating and role gating unchanged.
- Add optional persistence/export only for ops visibility and incident analysis.

## Current State
- Queue metrics are in-memory counters (`queued`, `started`, `succeeded`, `failed`, `retried`, `dropped`, `enqueueFailed`, `parseFailed`).
- Snapshots are available through internal, gated endpoints.
- Structured telemetry is now standardized with `correlationId`, `stage`, `status`, `outcome`, `attempt`, `cleanupMode`.

## Gaps
- Counters reset on process restart.
- No historical trend over time windows.
- No lightweight export for incident review without log replay.

## Safe Incremental Plan

### Phase 1 (Low Risk)
- Add an optional periodic snapshot writer (disabled by default):
  - env flag: `ENABLE_QUEUE_METRICS_PERSISTENCE=1`
  - interval: `QUEUE_METRICS_PERSIST_INTERVAL_MS` (default 60000)
- Write compact JSONL snapshots to local storage:
  - `storage/metrics/queue-metrics-YYYY-MM-DD.jsonl`
- Include:
  - timestamp
  - per-queue totals
  - aggregate totals

### Phase 2 (Low Risk)
- Add internal-only export utility to dump bounded window:
  - CLI/script reads JSONL files and outputs summary
  - no API surface changes required

### Phase 3 (Optional)
- Add bounded retention policy:
  - `QUEUE_METRICS_RETENTION_DAYS` (default 7)
  - daily cleanup task

## Contract Safety Rules
- Do not change public API payloads.
- Do not expose persistence endpoints publicly.
- Keep auth + SuperAdmin checks for internal metrics routes.
- Persistence failures must be non-blocking and only produce structured warning logs.

## Initial Data Shape (Suggested)
```json
{
  "ts": "2026-04-05T10:30:00.000Z",
  "queues": {
    "fileWorkflow": {
      "totals": {
        "queued": 120,
        "started": 120,
        "succeeded": 118,
        "failed": 2,
        "retried": 4,
        "dropped": 0,
        "enqueueFailed": 1,
        "parseFailed": 0
      }
    }
  },
  "totals": {
    "queued": 120,
    "started": 120,
    "succeeded": 118,
    "failed": 2,
    "retried": 4,
    "dropped": 0,
    "enqueueFailed": 1,
    "parseFailed": 0
  }
}
```

## Rollout Checklist
1. Keep feature behind `ENABLE_QUEUE_METRICS_PERSISTENCE`.
2. Add unit tests for writer no-op when disabled.
3. Add unit tests for non-blocking write failure behavior.
4. Verify no change in internal metrics endpoint responses.
