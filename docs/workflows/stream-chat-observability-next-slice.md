# Stream Chat Observability Next Slice

## Reviewed file
- `M-server/services/streamChatService.js`

## Current telemetry drift
- The service still has many direct `console.warn/error/log` calls.
- High-traffic clusters:
  - workspace bootstrap (`createWorkspaceBootstrap`, `createWorkspaceQuickBootstrap`, `createWorkspaceFullBootstrap`)
  - background cache revalidation logs
  - channel/admin operations (`addMembersToGroup`, `removeMemberFromGroup`, `deleteChannelForEveryone`)

## Safest incremental standardization step
1. Add shared structured logger only for bootstrap + cache-revalidation blocks first.
2. Keep existing throw/return behavior unchanged.
3. Propagate a correlation id per bootstrap request flow.
4. Preserve non-blocking behavior for background refresh failures.

## Why this step first
- Minimal blast radius compared to channel mutation paths.
- Bootstrap paths are already encapsulated and easier to instrument consistently.
- Improves production diagnostics without touching public API contracts.

## Defer for later slices
- Full channel lifecycle/moderation paths.
- Broadcast/create/delete channel orchestration.
- Any behavioral refactor (not needed for this telemetry-only phase).
