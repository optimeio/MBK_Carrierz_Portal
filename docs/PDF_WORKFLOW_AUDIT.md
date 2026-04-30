# PDF Workflow Audit

Generated on: 2026-04-01

## Scope

This audit maps every PDF-related workflow I found across:

- current frontend: `M-client`
- current backend: `M-server`
- legacy frontend: `frontend`
- legacy backend: `backend`
- webhook and worker surfaces that could affect PDF delivery or background processing

This document separates:

- real end-to-end PDF flows
- client-side only PDF exports
- upload and storage flows for PDF files
- legacy or incomplete flows
- webhook and background worker paths that are adjacent but not actually generating PDFs

## High-Level Architecture

- The active monorepo is the workspace root package with workspaces `M-client` and `M-server`.
- Default backend startup uses `M-server/package.json:7-8`, which starts `server.mjs`.
- API routes are mounted under `/api` in `M-server/server.mjs:123`.
- Uploaded files are exposed through static aliases in `M-server/server.mjs:118-120`.
- Route mounting is centralized in `M-server/routes/index.mjs:51-76`.

## Current Stack: PDF Flow Inventory

### 1. Trainer attendance PDF check-in flow

Status: active end-to-end

Purpose:

- A trainer can either upload an existing attendance PDF or scan multiple images and convert them into a PDF before check-in.
- The PDF is stored on the server and then pushed into the training day Google Drive hierarchy.

Frontend path:

- The check-in modal is opened from `M-client/src/portals/trainer/TrainerSchedule.jsx:668`.
- PDF creation from scanned images happens in `M-client/src/portals/trainer/TrainerSchedule/CheckInModal.jsx:88-148`.
- The generated blob is wrapped as `attendancePdf` in `M-client/src/portals/trainer/TrainerSchedule/CheckInModal.jsx:141-148`.
- Check-in submission is handled in `M-client/src/portals/trainer/TrainerSchedule.jsx:758-816`.
- The frontend refuses check-in if no PDF is attached in `M-client/src/portals/trainer/TrainerSchedule.jsx:767-769`.
- The file is appended as `attendancePdf` in `M-client/src/portals/trainer/TrainerSchedule.jsx:813`.
- The request goes to `/api/attendance/check-in` in `M-client/src/portals/trainer/TrainerSchedule.jsx:816`.

Backend/API path:

- The route lives at `M-server/routes/attendanceRoutes.js:1312`.
- The stored PDF path is read from `req.files.attendancePdf[0].path` in `M-server/routes/attendanceRoutes.js:1410`.
- The attendance record stores the PDF in `attendance.attendancePdfUrl` in `M-server/routes/attendanceRoutes.js:1440` and `M-server/routes/attendanceRoutes.js:1497`.
- After save, the backend queues Drive sync in `M-server/routes/attendanceRoutes.js:1513-1516`.
- The queue helper is `queueStoredAttendanceDriveSync` in `M-server/routes/attendanceRoutes.js:1113-1137`.
- The queued sync eventually calls `syncStoredAttendanceFilesToDrive` defined at `M-server/routes/attendanceRoutes.js:1098`.

Upload config and storage:

- PDF upload field is declared in `M-server/config/upload.js:5`.
- The PDF directory is `uploads/attendance/pdfs` from `M-server/config/upload.js:37`.
- Multer field registration is in `M-server/config/upload.js:152-164`.

Drive sync and foldering:

- Attendance and geotag subfolders are created under each day folder inside the Drive sync logic at `M-server/routes/attendanceRoutes.js:1193-1240`.
- For check-in, the flow is asynchronous queue-based, not webhook-based.

View and download surfaces:

- SPOC attendance verification links to `/api/uploads/attendance/pdfs/...` in `M-client/src/portals/spoc/AttendanceVerification.jsx:557-559` and `M-client/src/portals/spoc/AttendanceVerification.jsx:901-903`.
- Day details modal exposes open and download links for the stored PDF in `M-client/src/components/modals/DayDetailsModal.jsx:809` and `M-client/src/components/modals/DayDetailsModal.jsx:834-842`.

Important note:

- Files are served by static middleware in `M-server/server.mjs:118-120`.
- The frontend appends `?token=...` to some file URLs, but static serving itself is handled by Express static, not by a PDF-specific controller.

### 2. Unified trainer attendance submit flow

Status: active end-to-end, separate from the trainer check-in/check-out UI

Purpose:

- This is the one-shot attendance submission route where the trainer can upload the attendance PDF plus attendance data and evidence in one request.

Frontend callers:

- `M-client/src/services/attendanceService.js` posts multipart data to `/attendance/submit`.
- Legacy-style trainer submission pages also post here:
  - `frontend/src/pages/trainer/TrainerAttendanceSubmit.jsx`
  - `frontend/src/pages/trainer/AttendanceSubmit.jsx`

Backend/API path:

- The route lives at `M-server/routes/attendanceRoutes.js:3260`.
- The uploaded attendance PDF is read in `M-server/routes/attendanceRoutes.js:3366`.
- If student rows exist, the backend also auto-generates an Excel sheet in `M-server/routes/attendanceRoutes.js:3376-3415`.
- Direct Drive sync is performed in `M-server/routes/attendanceRoutes.js:3422-3434`.

What this flow stores:

- `attendancePdfUrl`
- `attendanceExcelUrl`
- signature
- activity photos
- activity videos
- student attendance list

Difference from the check-in flow:

- `/attendance/check-in` queues sync after save.
- `/attendance/submit` performs the Drive sync inside the request lifecycle.
- `/attendance/submit` also auto-generates an Excel attachment when student rows are present.

### 3. Check-out workflow

Status: active, but not a PDF generation flow

Purpose:

- Completes the attendance lifecycle with geotagged photo evidence.

Key points:

- Route is `M-server/routes/attendanceRoutes.js:1812`.
- This flow handles geo images, signature, activity photos, and activity videos.
- It does not generate or require a new PDF.
- It is included here because it is part of the end-to-end attendance workflow surrounding the stored attendance PDF.

Conclusion:

- The PDF belongs to check-in or submit.
- Check-out is evidence completion, not PDF creation.

### 4. Day Details report PDF

Status: active, client-side only

Purpose:

- Generates a human-readable PDF summary for a specific day record from the SPOC/admin modal.

Frontend path:

- Generator entry point is `M-client/src/components/modals/DayDetailsModal.jsx:147`.
- The PDF is built with jsPDF in `M-client/src/components/modals/DayDetailsModal.jsx:149`.
- The final file is saved in `M-client/src/components/modals/DayDetailsModal.jsx:281`.

What it contains:

- trainer and schedule overview
- attendance counts
- check-in/check-out timing
- geo information
- embedded evidence images when available

Stored PDF interaction in same modal:

- Existing attendance PDF presence is shown in `M-client/src/components/modals/DayDetailsModal.jsx:569`.
- Existing server-stored PDF cards are rendered in `M-client/src/components/modals/DayDetailsModal.jsx:809`.
- Open and download URLs are built in `M-client/src/components/modals/DayDetailsModal.jsx:834-842`.

Conclusion:

- This PDF is generated entirely in the browser.
- It is separate from the uploaded attendance evidence PDF.

### 5. SPOC schedule export PDFs

Status: active, client-side only

Purpose:

- Exports schedule views as PDFs for SPOC users.

Frontend path:

- Shared lazy PDF import helper is `M-client/src/portals/spoc/Scheduler.jsx:49`.
- Session overview PDF saves at `M-client/src/portals/spoc/Scheduler.jsx:528`.
- Training itinerary PDF saves at `M-client/src/portals/spoc/Scheduler.jsx:654`.

Conclusion:

- No backend endpoint is involved.
- These are on-demand browser exports of data already loaded into the page.

### 6. Admin trainer activity PDF

Status: active, client-side only

Purpose:

- Exports the trainer activity table to PDF.

Frontend path:

- Entry point is `M-client/src/portals/admin/TrainerActivity.jsx:69`.
- jsPDF instance is created at `M-client/src/portals/admin/TrainerActivity.jsx:71`.
- Output is saved at `M-client/src/portals/admin/TrainerActivity.jsx:92`.

Conclusion:

- Browser-generated only.
- No backend PDF route exists for this report.

### 7. Admin overall attendance PDF

Status: active, client-side only

Purpose:

- Exports the overall attendance table to PDF.

Frontend path:

- Entry point is `M-client/src/portals/admin/TrainerOverallAttendance.jsx:185`.
- jsPDF instance is created at `M-client/src/portals/admin/TrainerOverallAttendance.jsx:187`.
- Output is saved at `M-client/src/portals/admin/TrainerOverallAttendance.jsx:208`.

Conclusion:

- Browser-generated only.
- Separate from the uploaded attendance evidence PDF.

### 8. Admin trainer hub PDF

Status: active, client-side only

Purpose:

- Exports trainer queue data from the Trainer Hub screen.

Frontend path:

- Entry point is `M-client/src/portals/admin/TrainerList.jsx:600`.
- jsPDF instance is created at `M-client/src/portals/admin/TrainerList.jsx:607`.
- Output is saved at `M-client/src/portals/admin/TrainerList.jsx:639-640`.

Conclusion:

- Browser-generated only.

### 9. Salary payslip PDF

Status: active in admin UI, client-side only

Purpose:

- Generates a trainer payslip PDF from salary records.

Frontend path:

- Entry point is `M-client/src/portals/admin/SalaryCalculation.jsx:89`.
- jsPDF instance is created at `M-client/src/portals/admin/SalaryCalculation.jsx:91`.
- The final file is saved at `M-client/src/portals/admin/SalaryCalculation.jsx:140`.

Backend/API relationship:

- Salary data is fetched from `/api/salaries`.
- Salary records are calculated and paid via the backend in `M-server/routes/salaryRoutes.js`.
- The backend does not generate or store the payslip PDF.

Conclusion:

- The payslip PDF exists only in the admin browser session.
- There is no persisted payslip file path or payslip download API in the current server.

### 10. NDA agreement PDF

Status: active backend-generated PDF flow

Purpose:

- Generates the official signed NDA/NTA agreement PDF for trainer onboarding and approval workflows.

Backend generator:

- The Drive sync helper is `syncTrainerNdaAgreementPdfToDrive` in `M-server/routes/trainerRoutes.js:155`.
- It generates the PDF through `generateNdaPdf`.
- The PDF generator implementation is in `M-server/utils/generateNtaPdf.js`.
- The alias export file is `M-server/utils/generateNdaPdf.js`.

When it is generated:

- During final legacy registration submit in `M-server/routes/trainerRoutes.js:1130`.
- The actual NDA generation call happens in `M-server/routes/trainerRoutes.js:1207-1209`.
- When document verification fully approves the trainer, the NDA is regenerated in `M-server/routes/trainerRoutes.js:1668` and `M-server/routes/trainerRoutes.js:1761-1764`.

What the PDF includes:

- trainer identity details
- agreement content from NDA template
- signature block
- QR verification payload
- approval hash and approval stamp logic
- output to `uploads/NDA/<trainerId>.pdf` before Drive upload

Where it is stored afterward:

- Uploaded to the trainer documents Drive folder
- Saved into trainer document fields such as `ndaAgreementPdf`
- Reflected in trainer-facing and admin-facing views

Frontend surfaces:

- Trainer profile reads `ndaAgreementPdf` in `M-client/src/portals/trainer/TrainerProfile.jsx:941-963`.
- Admin NDA management reads agreement PDF fields in `M-client/src/portals/admin/NdaManagement.jsx:124`.
- Admin trainer document views also surface the agreement PDF in `M-client/src/portals/admin/TrainerDocuments.jsx`.

Related registration route:

- `M-server/routes/trainerRoutes.js:1434` is `submit-registration`.
- This route moves the trainer into review status, but the actual NDA PDF generation in the current code path is tied to `/trainers/submit` and later approval regeneration.

### 11. Daily company trainer report PDF

Status: implemented backend PDF flow, but startup wiring is not on the default server path

Purpose:

- Generates a company summary PDF and emails it as a daily report attachment.

Backend path:

- PDF helper import is in `M-server/services/dailyTrainerReportService.js:13`.
- Main job function is in `M-server/services/dailyTrainerReportService.js:104`.
- The PDF file is created in `M-server/services/dailyTrainerReportService.js:142`.
- The cron schedule is defined in `M-server/services/dailyTrainerReportService.js:199`.

Output characteristics:

- Temporary PDF file in `M-server/temp`
- Attached to outbound email
- Deleted after send attempt

Important startup note:

- Default startup is `node server.mjs` from `M-server/package.json:7-8`.
- `server.mjs` does not initialize `dailyTrainerReportService`.
- The service is initialized in `M-server/fix_server.cjs:182-183`.

Conclusion:

- The PDF generation code exists and is complete.
- The scheduled daily report may not run under the current default startup path unless another runtime initializes it.

### 12. Backend test PDF endpoint

Status: implemented, but not mounted on the default server path

Purpose:

- Simple PDFKit-based health check endpoint for verifying server-side PDF generation.

Backend path:

- Route is `M-server/routes/testRoutes.js:7`.
- It uses the generic `generatePDF` helper from `M-server/utils/pdfGenerator.js`.

Frontend caller:

- `M-client/src/features/auth/pages/VerificationPage.jsx:54-55` opens `${API_BASE_URL}/test/pdf`.

Important mounting note:

- `testRoutes` is not mounted in `M-server/routes/index.mjs`.
- It is mounted in `M-server/fix_server.cjs:175`.

Conclusion:

- The endpoint exists in code.
- Under the default `server.mjs` startup path, `/api/test/pdf` is not currently mounted.

## API and File Endpoint Inventory

### Active current-stack endpoints

- `POST /api/attendance/check-in`
- `POST /api/attendance/check-out`
- `POST /api/attendance/submit`
- `GET /api/attendance/:id/export-excel`
- `POST /api/trainers/submit`
- `POST /api/trainers/submit-registration`
- `PUT /api/trainers/:id/verify-doc-detail`
- `GET /api/uploads/...`
- `GET /uploads/...`

### Implemented but not mounted on default startup

- `GET /api/test/pdf`

### File fields used for current attendance uploads

- `attendancePdf`
- `attendanceExcel`
- `studentsPhoto`
- `signature`
- `photo`
- `photos`
- `image`
- `images`
- `checkOutGeoImage`
- `activityPhotos`
- `activityVideos`
- `checkOutSignature`

Source:

- `M-server/config/upload.js:152-164`

## Webhook and Worker Inventory

### Current webhook route

Status: active, but unrelated to PDFs

- Mounted at `/api/webhooks` in `M-server/routes/index.mjs:76`.
- Stream webhook receiver is `M-server/routes/streamWebhookRoute.mjs:17`.
- It publishes chat events through `publishEvent('chat_events', ...)` in `M-server/routes/streamWebhookRoute.mjs:33`.

Conclusion:

- This webhook path is for chat events only.
- It does not create, attach, queue, or distribute PDFs.

### Event worker

Status: active, but unrelated to PDFs

- `M-server/workers/analyticsWorker.js` subscribes to `chat_events`.
- It handles chat notifications, not PDF processing.

### Redis webhook queue helper

Status: present, appears unused by current routes

- Helper exists in `M-server/services/webhookQueue.js`.
- Worker exists in `M-server/workers/webhookWorker.js`.
- No current caller was found for `pushWebhookEvent`.

Conclusion:

- There is no PDF-specific webhook worker in the current repo.
- Attendance PDF processing uses direct services and Drive sync helpers, not webhook delivery.

## Legacy Stack Inventory

### Legacy backend attendance PDF handling

Status: storage flow only, no PDF generation

- Legacy check-in route exists in `backend/routes/attendanceRoutes.js`.
- Legacy check-out route exists in `backend/routes/attendanceRoutes.js`.
- Legacy admin upload path also stores `attendancePdfUrl`.
- Legacy upload config stores attendance PDFs under `uploads/attendance/pdfs`.

Conclusion:

- The legacy backend accepts and stores attendance PDFs.
- It does not generate PDFs server-side.

### Legacy frontend trainer attendance upload pages

Status: upload-only

Pages:

- `frontend/src/pages/trainer/TrainerAttendanceSubmit.jsx`
- `frontend/src/pages/trainer/TrainerAttendanceForm.jsx`
- `frontend/src/pages/trainer/AttendanceSubmit.jsx`

Behavior:

- These pages attach `attendancePdf` and post multipart attendance payloads.
- They are part of the older attendance submission experience.

### Legacy trainer payslip pages

Status: incomplete placeholder

Files:

- `frontend/src/pages/trainer/TrainerPaySlips.jsx`
- `M-client/src/portals/trainer/TrainerPaySlips.jsx`

Observation:

- Both pages show pay slip UI.
- Both are mock or TODO implementations and do not currently download a real PDF from the backend.

### Legacy and current ID card downloads

Status: export exists, but it is PNG image export, not PDF

Files:

- `frontend/src/components/modals/IDCardModal.jsx:38-41`
- `M-client/src/utils/downloadIDCard.js:8`

Behavior:

- Both use `html2canvas`.
- Output is image-based export, not PDF generation.

## Complete End-to-End Summary

### A. Attendance evidence PDF flow

1. Trainer opens check-in.
2. Trainer uploads a PDF or scans pages into a PDF in the browser.
3. Frontend submits multipart form with `attendancePdf`.
4. Backend stores the file path in `attendancePdfUrl`.
5. Backend syncs the stored file to the day-specific Drive folder structure.
6. SPOC/admin users later view or download the stored PDF from static file URLs.

Current code path:

- `M-client/src/portals/trainer/TrainerSchedule/CheckInModal.jsx`
- `M-client/src/portals/trainer/TrainerSchedule.jsx`
- `M-server/routes/attendanceRoutes.js`
- `M-server/config/upload.js`
- `M-client/src/portals/spoc/AttendanceVerification.jsx`
- `M-client/src/components/modals/DayDetailsModal.jsx`

### B. One-shot trainer attendance submission flow

1. Trainer fills older or alternate attendance form.
2. Frontend posts to `/api/attendance/submit`.
3. Backend stores attendance PDF and supporting evidence.
4. Backend optionally generates attendance Excel from student rows.
5. Backend syncs uploaded files to Drive.

### C. NDA agreement PDF flow

1. Trainer completes agreement step and final registration.
2. Backend generates official NDA PDF using PDFKit.
3. Backend uploads the PDF to the trainer documents Drive folder.
4. The Drive file URL is saved into trainer document fields.
5. Trainer/admin pages surface that stored NDA PDF later.
6. On final approval, backend regenerates the PDF with approval stamp and updated metadata.

### D. Browser-only report export flow

1. User opens report screen already backed by table data.
2. Frontend creates a jsPDF document in the browser.
3. Frontend saves the file locally with `doc.save(...)`.

Screens in this group:

- trainer activity
- overall attendance
- trainer hub
- salary payslip
- scheduler exports
- day details report

### E. Backend-generated email attachment flow

1. Daily report service builds company metrics.
2. Backend generates a PDF file in temp storage.
3. Backend emails the PDF as an attachment.
4. Temp file is cleaned up.

## Gaps and Important Findings

- There is no webhook-driven PDF generation flow in the current codebase.
- Attendance PDF movement to Drive is service-based, not webhook-based.
- `GET /api/test/pdf` exists in code but is not mounted by the default `server.mjs` startup path.
- Daily report PDF generation exists, but scheduled initialization is wired in `fix_server.cjs`, not in the default `server.mjs` entrypoint.
- Trainer pay slip download pages are still incomplete on the trainer-facing side.
- Some current and legacy screens coexist, so both stacks need to be considered during maintenance.

## Final Answer

If the goal is "find every PDF workflow across frontend, backend, API, and webhook surfaces without missing any," the complete set is:

- trainer attendance evidence PDF upload and Drive sync
- alternate one-shot attendance submit PDF upload flow
- browser-generated day details PDF
- browser-generated SPOC scheduler PDFs
- browser-generated admin trainer activity PDF
- browser-generated admin overall attendance PDF
- browser-generated admin trainer hub PDF
- browser-generated admin salary payslip PDF
- backend-generated trainer NDA agreement PDF
- backend-generated daily company report PDF attachment
- backend test PDF endpoint that is implemented but not mounted by default
- legacy attendance PDF upload/storage flows
- non-PDF but adjacent ID card image export flows
- webhook routes that exist for chat only and do not process PDFs
