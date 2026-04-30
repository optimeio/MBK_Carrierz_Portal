# Step 13 Testing And Validation Workflow

## 1) Unit Tests

### Frontend
- Run:
  - `cd M-client`
  - `npm run test:unit`
- Covers:
  - long-render threshold logic
  - render-profiler callback payload
  - render-profiler log throttling

### Backend
- Run:
  - `cd M-server`
  - `npm run test:unit`
- Covers:
  - canonical status normalization
  - geo-tag verification outcomes

## 2) API Tests

- Run:
  - `cd M-server`
  - `npm run test:api`
- Covers:
  - `/api/v1/*` response envelope success format
  - `/api/v1/*` response envelope error format

## 3) E2E Tests

- Run:
  - `cd M-server`
  - `npm run test:e2e`
- Covers:
  - auth-protected checkout verification endpoint flow
  - auto-verified result path
  - manual-review-required result path

## 4) React DevTools Profiling

### Pages instrumented with a 50ms threshold profiler
- Admin trainer list
- SPOC attendance verification
- SPOC geo verification

### How to profile
1. Open Chrome DevTools with React DevTools installed.
2. Go to the **Profiler** tab and record while interacting with heavy screens.
3. Filter commits above `50ms`.
4. Correlate with console warnings emitted by `RenderProfiler`:
   - message format: `[render-profiler] <Component> <phase> render took <duration>ms`
5. Prioritize components with repeated >50ms commits.

## 5) Acceptance Checks

- Unit/API/E2E commands pass.
- No duplicate listeners/timers introduced by recent changes.
- Render profiler logs stay below threshold during normal list pagination/filtering.

