# Notifications/Chat Async Hotspot Review

## Scope
- Backend async-heavy notification/chat surfaces only.
- No API contract or UI behavior changes.

## Files Reviewed
- `M-server/services/notificationService.js`
- `M-server/services/streamChatService.js`
- `M-server/routes/chatRoutes.mjs`
- `M-server/controllers/chatController.mjs`

## Current Hotspots

### 1) `notificationService.js` (Safest next slice)
- Uses many direct `console.warn/error/log` calls in async send/fallback branches:
  - Twilio init/setup warnings
  - SMS/WhatsApp success/failure
  - Google Chat webhook failure
  - Unified dispatch error path
  - push/email fallback logging
- No shared correlation propagation across these async steps.
- Side effects are mostly best-effort already, which makes observability-only migration low risk.

### 2) `streamChatService.js` (Higher-risk follow-up)
- Large async surface with many `console.*` branches.
- Mixes bootstrap, cache revalidation, channel CRUD, and moderation paths.
- Safe to migrate incrementally, but larger blast radius than `notificationService.js`.

### 3) `chatRoutes.mjs` (Selective route-level drift)
- Mostly thin adapters, but still has inline `console.warn` in broadcast publish fallback.
- Should be handled after service-level normalization to avoid fragmented logging patterns.

## Recommended Next Safe Step
1. Apply shared structured logger to `notificationService.js` first.
2. Introduce optional correlation id plumbing for async notification operations:
   - `correlationId`
   - `stage`
   - `status`
   - `outcome`
   - `attempt`
   - `notifyChannel`
   - `cleanupMode` (when fallback/compensation occurs)
3. Keep all return payloads unchanged (internal observability only).
4. Add unit/API coverage for:
   - non-breaking fallback behavior
   - logger payload shaping where testable
   - no change to caller-facing response shapes

## Why this is the safest value-first move
- High async side-effect density.
- Existing behavior is already non-blocking in several branches.
- Can standardize telemetry with very low business-logic risk.
- Creates a clean template before touching larger `streamChatService.js` paths.
