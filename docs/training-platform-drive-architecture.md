# Training Platform Drive Architecture

## Core Rule

Portal hierarchy and Google Drive hierarchy must stay identical:

`Company -> Course -> College -> Department -> Day_1..Day_12 -> Attendance / GeoTag`

Every level stores Drive folder IDs in MongoDB so uploads never guess paths at runtime.

## Backend Modules

- `M-server/services/googleDriveService.js`
  - Google Drive v3 service-account client
  - `supportsAllDrives: true`
  - upload retry support via `uploadToDriveWithRetry`
- `M-server/services/googleDriveTrainingHierarchyService.js`
  - low-level folder creation/reuse for the training hierarchy
- `M-server/services/trainingFolderService.js`
  - database-aware hierarchy sync
  - persists folder IDs and Drive links
  - auto-creates missing `Schedule` day rows when requested
- `M-server/services/trainingUploadService.js`
  - upload routing by `fileType`
  - file validation
  - trainer assignment security
  - Schedule/Attendance/ScheduleDocument updates
  - Drive audit logging

## API Surface

Mounted under `/api/training-platform`

- `POST /hierarchy/sync`
  - syncs Drive folders from DB hierarchy
  - supports company/course/college/department scope
- `POST /days/:dayId/upload`
  - body: `fileType`
  - files: multipart `files[]`
- `GET /days/:dayId/files`
  - optional query: `fileType`, `status`
- `GET /days/:dayId/status`

## Upload Rules

- `attendance`
  - allowed: `.pdf`, `.xls`, `.xlsx`
  - uploads to `attendanceFolderId`
- `geo`
  - allowed: `.jpg`, `.jpeg`, `.png`, `.mp4`
  - uploads to `geoTagFolderId`

## Status Rules

- `not_assigned`
  - no trainer on the day
- `pending`
  - trainer assigned, but either attendance or geo is missing
- `completed`
  - both attendance and geo uploaded

Persisted on `Schedule`:

- `attendanceUploaded`
- `geoTagUploaded`
- `dayStatus`
- `dayStatusUpdatedAt`

## Security

- service-account Drive auth only
- trainer uploads/view access restricted to assigned day
- hierarchy sync restricted to training hierarchy managers
- file access limited by training role checks
- unsupported file types rejected before Drive upload
- suspicious filenames blocked

## Audit and Resilience

- upload errors and successes append JSON lines to:
  - `M-server/training_upload_audit.log`
- Drive uploads retry on retryable failures
- missing folder IDs are repaired via hierarchy sync before upload
