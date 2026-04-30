# Documents Family Migration Plan (Phase Start)

## Scope Snapshot
- Route mounts currently point both to the same legacy handler:
  - `/api/v1/documents/*` -> `trainerDocumentRoutes`
  - `/api/trainer-documents/*` -> `trainerDocumentRoutes`
- `trainerDocumentRoutes.js` currently owns upload, read, verification, status transitions, reminder flows, and notification side effects.
- Drive and upload dependencies are shared with:
  - `googleDriveService`
  - `googleDriveTrainerDocumentHierarchyService`
  - `trainingUploadService`

## Active Flows
1. Document upload:
   - `POST /trainer-documents/upload`
   - Used by trainer registration/profile and admin-side document re-upload.
2. Trainer document read:
   - `GET /trainer-documents/my-documents`
   - `GET /trainer-documents/trainer/:trainerId`
3. Document verification:
   - `PUT /trainer-documents/:id/verify`
4. Trainer profile document-state transitions:
   - `PUT /trainer-documents/trainer/:trainerId/status`
   - `PUT /trainer-documents/submit-verification`
   - `PUT /trainer-documents/trainer/:trainerId/move-to-review`
   - `POST /trainer-documents/trainer/:trainerId/approach`

## Duplicate / Coupling Risks
- Dual route families (`/v1/documents` and `/trainer-documents`) share one monolithic route file.
- Frontend consumers call legacy paths directly (`/trainer-documents/*`) from multiple screens and services:
  - `TrainerDocuments.jsx`
  - `TrainerProfile.jsx` (admin)
  - `NdaManagement.jsx`
  - `trainerService.js`
- Document read endpoint (`/trainer/:trainerId`) contains backfill/upsert side effect for legacy NDA fields while serving data.
- Upload flow mixes:
  - file validation
  - trainer access/registration-step gating
  - drive hierarchy sync
  - drive upload
  - workflow recompute
  - notification side effects

## Safest First Extraction Slice
Start with **read-only document endpoints**:
1. `GET /trainer-documents/my-documents`
2. `GET /trainer-documents/trainer/:trainerId`

Why first:
- High reuse across admin/trainer screens.
- Lower blast radius than write/verification/status routes.
- Allows modular repository/service contracts before touching side-effect-heavy upload/verify flows.

## Adapter-Safe Migration Shape
Create `M-server/modules/documents/`:
- `documents.routes.js`
- `documents.controller.js`
- `documents.service.js`
- `documents.repository.js`
- `documents.schema.js`
- `documents.types.js`

Legacy adapter strategy:
- Keep existing `trainerDocumentRoutes.js` paths active.
- Delegate read handlers into module controllers first.
- Preserve exact payload shapes and sort order (`createdAt: -1`).
- Preserve NDA backfill behavior behind service boundary (no behavior change).

## Parity Test Targets (first slice)
1. `GET /my-documents`
   - trainer not found -> `404` + same message
   - success shape `{ success: true, data: [...] }`
   - sorted newest-first
2. `GET /trainer/:trainerId`
   - invalid trainer id -> `400`
   - success shape parity
   - NDA backfill/upsert parity
   - empty documents parity

## Deferred (after read parity lock)
- Upload extraction (`POST /upload`) with side-effect parity tests.
- Verify/status/move-to-review/submit-verification extraction.
- Optional async job handoff for heavy Drive/file side effects.
