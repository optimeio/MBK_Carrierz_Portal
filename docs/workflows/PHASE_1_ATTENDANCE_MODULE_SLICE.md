# Phase 1 - Attendance Module Slice (Frontend)

## What changed
- Introduced a dedicated attendance domain module:
  - `M-client/src/modules/attendance/api/attendanceApi.js`
  - `M-client/src/modules/attendance/hooks/useAttendanceVerificationList.js`
  - `M-client/src/modules/attendance/hooks/useVerifyAttendanceSubmission.js`
  - `M-client/src/modules/attendance/hooks/useGeoVerificationSubmissions.js`
  - `M-client/src/modules/attendance/index.js`

- Refactored SPOC screens to use module hooks:
  - `M-client/src/portals/spoc/AttendanceVerification.jsx`
  - `M-client/src/portals/spoc/GeoTagVerification.jsx`

## Why this helps
- Moves server-state orchestration out of portal UI files into domain hooks.
- Reduces duplicate fetch logic and keeps TanStack Query patterns consistent.
- Adds stable domain query keys for targeted invalidation.
- Enforces 300ms debounced search on geo verification and attendance verification list filtering.

## Behavior
- Existing verification and listing behavior is preserved.
- Real-time socket updates still refresh the attendance verification list through query invalidation.
- Geo verification filtering, load-more, and download behavior remain unchanged.

## Validation
- `npm run build` completed successfully for `M-client`.

