# Phase 1 - Flow Type Tracker

Date: 2026-04-03
Purpose: Classify each workflow as exactly one type.
Canonical contract: `docs/workflows/PHASE_1_SOURCE_OF_TRUTH_CONTRACT.md`

Type legend:
- Active production flow
- Duplicate / overlapping flow
- Legacy / placeholder flow

## Tracker

| ID | Flow | Type | Evidence | Refactor handling |
|---|---|---|---|---|
| F01 | Auth and role routing | Active production flow | `M-client/middleware.mjs`, `M-client/app/Providers.jsx`, `M-client/src/utils/authRoles.js`, `M-server/routes/authRoutes.js` (`/login`, `/signup`, `/refresh-token`, `/logout`) | Keep route and role mapping contracts stable. |
| F02 | Trainer onboarding (step flow + verification) | Active production flow | `M-client/src/features/auth/pages/TrainerRegistration.jsx`, `M-server/routes/authRoutes.js` (`/trainer-reg-init`, `/verify-registration-otp`), `M-server/routes/trainerRoutes.js` (`/create-step1`, `/update-step2`, `/update-step3`, `/submit`) | Keep onboarding state machine and document status transitions stable. |
| F03 | SPOC scheduling | Active production flow | `M-client/src/services/scheduleService.js`, `M-client/src/portals/spoc/Scheduler.jsx`, `M-server/routes/scheduleRoutes.js` | Preserve schedule CRUD and bulk upload endpoint behavior. |
| F04 | Trainer attendance check-in/check-out | Active production flow | `M-client/src/portals/trainer/TrainerSchedule.jsx` (`/attendance/check-in`, `/attendance/check-out`), `M-server/routes/attendanceRoutes.js` | Preserve SPOC approval gate before check-out and geo rules. |
| F05 | SPOC geo verification | Active production flow | `M-client/src/portals/spoc/GeoTagVerification.jsx`, `M-server/routes/attendanceRoutes.js` (`/:id/verify-geo`, list with `view=geo-verification`) | Keep current decision states and filters. |
| F06 | Trainer document verification | Active production flow | `M-client/src/portals/admin/TrainerDocuments.jsx`, `M-server/routes/trainerDocumentRoutes.js` (`/upload`, `/trainer/:trainerId`, `/:id/verify`, `/submit-verification`) | Preserve verification statuses and rejection comment behavior. |
| F07 | Salary calculation and payout actions | Active production flow | `M-client/src/portals/admin/SalaryCalculation.jsx`, `M-server/routes/salaryRoutes.js` (`/`, `/calculate`, `/pay/:id`, `/rate/:trainerId`) | Keep payroll action endpoints and payloads unchanged. |
| F08 | Complaints lifecycle | Active production flow | `M-client/src/portals/trainer/TrainerComplaints.jsx`, `M-client/src/portals/admin/ComplaintList.jsx`, `M-server/routes/complaintRoutes.js` | Keep complaint create/list/update behavior stable across roles. |
| F09 | Attendance evidence PDF upload and Drive sync | Active production flow | `M-server/routes/attendanceRoutes.js` (`/check-in`, `queueStoredAttendanceDriveSync`, `syncStoredAttendanceFilesToDrive`), `docs/PDF_WORKFLOW_AUDIT.md` | Preserve file fields and Drive sync side effects. |
| F10 | NDA agreement PDF generation | Active production flow | `M-server/routes/trainerRoutes.js` (`syncTrainerNdaAgreementPdfToDrive`), `M-server/utils/generateNdaPdf.js`, `docs/PDF_WORKFLOW_AUDIT.md` | Preserve NDA file generation + trainer document linking. |
| F11 | Attendance one-shot submit (`/attendance/submit`) vs check-in/check-out flow | Duplicate / overlapping flow | `M-client/src/services/attendanceService.js` (`/attendance/submit`), `M-server/routes/attendanceRoutes.js` (`/submit`), `docs/PDF_WORKFLOW_AUDIT.md` section "alternate one-shot attendance submit flow" | Keep both for now; mark one canonical path in next phase. |
| F12 | Company onboarding surface A: `/verify-account` | Duplicate / overlapping flow | `M-client/src/features/auth/pages/VerifyAccount.jsx`, `M-server/routes/companyInviteRoutes.js` (`/:token`, `/complete`) | Keep behavior; unify with F13 in refactor plan. |
| F13 | Company onboarding surface B: `/company-onboarding/:token` + old auth invite flow | Duplicate / overlapping flow | `M-client/src/features/auth/pages/CompanyOnboarding.jsx`, `M-server/routes/companyInviteRoutes.js` (`/validate/:token`), `M-server/routes/authRoutes.js` (`/verify-token/:token`, `/complete-company-onboarding`), docs note overlap | Consolidate invite onboarding to one canonical surface. |
| F14 | Mixed PDF generation paths (server persisted vs browser-only exports) | Duplicate / overlapping flow | `docs/PDF_WORKFLOW_AUDIT.md` (attendance/NDA server flows + client jsPDF exports: day details, scheduler, activity, overall attendance, payslip) | Keep outputs; define one source-of-truth per document type. |
| F15 | Activity logs page data source | Legacy / placeholder flow | `M-client/src/portals/admin/ActivityLogs.jsx` uses hardcoded `logs` array | Replace with real audit endpoint before operational dependency. |
| F16 | Subscriptions page | Legacy / placeholder flow | `M-client/src/portals/admin/Subscriptions.jsx` uses hardcoded subscriptions | Keep out of critical path until backend-backed. |
| F17 | Payment tracking page | Legacy / placeholder flow | `M-client/src/portals/admin/PaymentTracking.jsx` uses hardcoded payments | Treat as prototype UI; do not use as source of truth. |
| F18 | Accountant dashboard card stats and links | Legacy / placeholder flow | `M-client/src/portals/accountant/AccountantDashboard.jsx` static stats + links to `/accouNDAnt/*` while app route root is `/accountant/*` | Fix route parity and data wiring before rollout. |
| F19 | Backend test PDF endpoint wiring | Legacy / placeholder flow | `docs/PDF_WORKFLOW_AUDIT.md` notes `/api/test/pdf` exists in code but not mounted in default `server.mjs` path | Keep non-critical; wire only if explicitly required. |
| F20 | Daily company report PDF scheduler startup path | Legacy / placeholder flow | `docs/PDF_WORKFLOW_AUDIT.md` notes scheduler wiring in `fix_server.cjs`, not default startup path | Keep as non-production until startup wiring is normalized. |

## Explicit duplicate set requested in Step 2
- Attendance check-in/check-out flow vs one-shot attendance submit flow: `F11`
- Duplicate company onboarding surfaces: `F12`, `F13`
- Mixed PDF generation paths: `F14`
- Placeholder dashboards and finance pages: `F15`, `F16`, `F17`, `F18`

## Quick count
- Active production flow: 10
- Duplicate / overlapping flow: 4
- Legacy / placeholder flow: 6
