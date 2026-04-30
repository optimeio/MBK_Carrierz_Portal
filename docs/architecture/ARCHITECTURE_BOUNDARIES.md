# Architecture Boundaries

Date: 2026-04-03

## Frontend boundary rules

1. `M-client/app/*` is routing/composition only.
2. App route files must not import `@/services/*`.
3. App route files must not import `@/modules/*/api/*` or deep non-UI internals.
4. Domain logic belongs in `M-client/src/modules/<domain>/*`.
5. Reusable cross-domain code belongs in `M-client/src/shared/*` (incremental migration target).

## Backend boundary rules

1. Routes are transport only (`router` + middleware + controller call).
2. Business logic must live in `service`.
3. Data access must live in `repository`.
4. Module services must not import another module’s repository directly.
5. Each module should include:
   - `<domain>.routes.js`
   - `<domain>.controller.js`
   - `<domain>.service.js`
   - `<domain>.repository.js`
   - `<domain>.schema.js`
   - `<domain>.types.js`

## Automated check

Run:

```bash
npm run arch:check
```

This checks:
- frontend route-layer forbidden imports
- backend module route-model separation
- backend cross-module repository isolation
- required backend module file set

## Current migration note

- Attendance module and trainer directory module follow the modular backend structure.
- Legacy route families still exist and are being migrated incrementally behind compatibility paths.

