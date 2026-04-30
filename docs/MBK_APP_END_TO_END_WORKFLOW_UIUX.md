# MBK App End-to-End Workflow and UI/UX Report

Generated: March 12, 2026
Project: MBK Carrierz / MBK Technology Training Management System

MBK is a multi-role training operations platform with separate surfaces for public users, trainers, SuperAdmin, SPOC/CollegeAdmin, and accouNDAnt users. This report maps the current end-to-end workflow and reviews the UI/UX across all routed pages declared in `M-client/src/App.jsx`, along with the shared layouts, service layer, and core backend flow they rely on.

## Scope
- Mapped all routed React pages declared in `M-client/src/App.jsx`.
- Validated shared layouts, authentication guards, represeNDAtive portal pages, key services, and major backend route flows.
- Focused on user-facing workflow, handoffs between roles, and practical UI/UX behavior as currently implemented in code.

## Limitations
- This report describes the implemeNDAtion present in the codebase, including hybrid and placeholder pages.
- Several admin and finance surfaces currently use static or partially mocked data; those pages are marked accordingly.
- Legacy folders shown elsewhere in the repo were not treated as the active app surface for this report; the active scope is the `M-client` and `M-server` application pair.

## Validated From
- `M-client/src/App.jsx`
- `M-client/src/context/AuthContext.jsx`
- `M-client/src/app/layouts/MainLayout.jsx`
- `M-client/src/components/common/Sidebar.jsx`
- `M-client/src/components/common/ProtectedRoute.jsx`
- `M-client/src/features/auth/pages/LandingPage.jsx`
- `M-client/src/features/auth/pages/Login.jsx`
- `M-client/src/features/auth/pages/TrainerRegistration.jsx`
- `M-client/src/features/auth/pages/CompanyOnboarding.jsx`
- `M-client/src/features/auth/components/RoleBasedRedirect.jsx`
- `M-client/src/portals/admin/Companies.jsx`
- `M-client/src/portals/admin/TrainerList.jsx`
- `M-client/src/portals/admin/TrainerDocuments.jsx`
- `M-client/src/portals/admin/TrainerOverallAttendance.jsx`
- `M-client/src/portals/admin/SalaryCalculation.jsx`
- `M-client/src/portals/spoc/Scheduler.jsx`
- `M-client/src/portals/spoc/AttendanceVerification.jsx`
- `M-client/src/portals/spoc/GeoTagVerification.jsx`
- `M-client/src/portals/trainer/TrainerDashboard.jsx`
- `M-client/src/portals/trainer/TrainerSchedule.jsx`
- `M-client/src/portals/trainer/TrainerProfile.jsx`
- `M-client/src/services/api.js`
- `M-client/src/services/scheduleService.js`
- `M-client/src/services/trainerService.js`
- `M-client/src/services/attendanceService.js`
- `M-server/routes/authRoutes.js`
- `M-server/routes/trainerRoutes.js`
- `M-server/routes/trainerDocumentRoutes.js`
- `M-server/routes/scheduleRoutes.js`
- `M-server/routes/attendanceRoutes.js`
- `M-server/routes/complaintRoutes.js`
- `M-server/routes/salaryRoutes.js`
- `M-server/routes/financialRoutes.js`

## Portal Matrix
### Public user
- Entry point: `/`
- Goal: Discover the platform, choose a registration path, or launch a role-specific login flow.
- Primary pages: `/`, `/trainer-signup`, `/signup`, `/login/*`

### Trainer
- Entry point: `/trainer-signup` or `/login/trainer`
- Goal: Complete onboarding, get verified, receive schedules, submit attendance evidence, and track payment/support.
- Primary pages: `/trainer/profile`, `/trainer/dashboard`, `/trainer/schedule`, `/trainer/pay-slips`, `/trainer/complaints`

### SuperAdmin
- Entry point: `/login/super-admin`
- Goal: Govern master data, approve users, verify trainer documents, oversee attendance, and manage cross-company operations.
- Primary pages: `/dashboard`, `/companies`, `/trainers`, `/documents`, `/approvals`, `/cities`

### SPOCAdmin / CollegeAdmin
- Entry point: `/login/spoc` or `/login/spoc-admin`
- Goal: Manage local delivery operations: schedules, trainer allocation, attendance verification, and geo-validation.
- Primary pages: `/spoc/dashboard`, `/spoc/schedule`, `/spoc/attendance`, `/spoc/geo-verification`, `/spoc/colleges`, `/spoc/trainers`

### AccouNDAnt
- Entry point: `/login/accouNDAnt`
- Goal: Review salary outputs, bank details, payment status, and summary finance reporting.
- Primary pages: `/accouNDAnt/dashboard`, `/accouNDAnt/salary`, `/accouNDAnt/bank-details`, `/accouNDAnt/payments`, `/accouNDAnt/financial-reports`

## Shared UX Patterns
- The public surface is brand-heavy and marketing-led, with neon/glass styling, strong gradients, and CTA cards.
- Authenticated desktop portals use a fixed left sidebar and sticky top bar, creating a predictable enterprise shell.
- The trainer experience is the most intentionally mobile-first surface, using `MobileTrainerLayout`, bottom navigation, cards, and motion.
- Admin and SPOC flows lean heavily on dense tables, modal dialogs, filters, and export controls.
- The codebase mixes Tailwind custom screens, Ant Design, Headless UI, and shadcn-style components, which creates visible UI inconsistency across roles.
- Security and process gating are embedded in the UI: `ProtectedRoute` enforces role access, while unverified trainers are locked to their profile workflow until verification is complete.

## End-to-End Journeys
### 1. Discovery, Login, and Access Routing
The app opens on a branded landing page and then funnels people either into registration or role-specific login. `AuthContext` restores local sessions, `ProtectedRoute` enforces access, and `RoleBasedRedirect` sends authenticated users to the correct dashboard.

- Users land on the public home page, browse announcement and registration sections, and open login from a modal entry point.
- Role-specific login pages are the same `Login` component with different headings and expected destinations.
- Login supports email/password with captcha, optional Google sign-in for selected flows, and OTP-based login support for some users.
- Successful sign-in stores user metadata plus JWT access token locally and uses `BroadcastChannel` to synchronize login/logout across tabs.
- If an account is pending, the user is rerouted to `/pending-approval`; if role and route do not match, the user is sent to `/unauthorized` or the correct dashboard.

Outcome: users reach the correct portal quickly, but the route model is slightly indirect because `/login` itself redirects back to `/`.

### 2. Trainer Onboarding and Profile Verification
Trainer onboarding is the richest workflow in the app. It is a four-step guided sequence with OTP verification, profile capture, document upload, selfie capture, agreement confirmation, and later admin review.

- Step 1 creates credentials and validates them through OTP verification.
- Step 2 collects personal and professional details, including city and specialization.
- Step 3 uploads compliance and identity documents, plus live selfie capture and resume/bank documents.
- Step 4 captures agreement acceptance and signature, then submits the registration package.
- After login, unverified trainers are forced to `/trainer/profile` until the profile is approved.
- Rejected documents can be re-uploaded from the trainer profile, and submission to admin review is explicit.

Outcome: the workflow is operationally strong and audit-friendly, though it is long and would benefit from consistent inline feedback across all steps.

### 3. Company Invite and Onboarding
Company onboarding is invite-driven. A tokenized route validates the invite, then a dedicated form collects company identity details, logo, and admin information before activating the company account.

- SuperAdmin initiates company creation or invite from the Companies area.
- The invited company admin opens a tokenized route and sees invite validation feedback.
- The onboarding form captures company name, admin name, phone, address, and optional logo.
- Submission creates the company record and activates the linked admin account.

Outcome: this is a clean single-purpose flow, but there are two overlapping invite surfaces in the codebase, which increases maintenance and UX duplication risk.

### 4. Planning, Assignment, and Schedule Operations
Scheduling is centered in the SPOC portal and then consumed in trainer and admin views. The Scheduler page supports manual assignment, rescheduling, bulk Excel upload, and a live dashboard mode.

- SPOC loads associations for companies, courses, colleges, and trainers.
- Schedules can be created singly, reassigned, bulk-created, or bulk-uploaded through an Excel template.
- `TrainerAnalytics` provides a deeper view of one trainer plus another assignment surface.
- Trainer receives schedule changes through portal data and backend notification flows.
- Admin and SPOC drill-down pages surface college and department-level delivery context.

Outcome: the scheduling backbone is robust and highly operational, though several screens are information-dense and desktop-oriented.

### 5. Training-Day Attendance Capture and Verification
Attendance is a multi-stage evidence workflow. Trainers submit session activity, location, student counts, scanned PDFs, and photo/video proof; SPOC then verifies check-in and geo-tagged check-out separately.

- Trainer opens a schedule entry and starts check-in from `/trainer/schedule`.
- The UI fetches live geolocation, student roster data, and session context before allowing submission.
- Evidence can include attendance PDF generation, student attendance rows, check-in photo, multiple check-out photos, and activity videos.
- Submitted records enter pending verification status for SPOC review.
- `AttendanceVerification` handles check-in review; `GeoTagVerification` handles check-out geo evidence, on-site distance, images, and approval inputs.
- Approved check-out can advance schedule completion; rejected entries create a feedback loop back to trainer operations.

Outcome: the workflow is comprehensive and traceable, but it is one of the longest UX sequences in the product and should be treated as the primary optimization target.

### 6. Payroll, Reporting, and Complaint Resolution
Once activity is approved, salary and payment pages support payout processing, while complaint pages create the exception-handling loop across trainer, SPOC, admin, and accouNDAnt roles.

- `SalaryCalculation` pulls salary records, triggers recalculation by month, updates daily rate, and can generate trainer payslips as PDFs.
- `AccouNDAntBankDetails` gives a read-only payment-prep view of trainer banking information.
- `PaymentTracking` and `FinancialReports` expose payment and reporting surfaces, though both are partially placeholder today.
- `TrainerComplaints` lets trainers submit complaint or feedback tickets with category, priority, anonymity, and attachments.
- `ComplaintList` and `ComplaintDetails` let admins and assigned roles triage, update, and close the ticket loop.

Outcome: the issue-resolution loop exists end to end, but financial pages vary widely in maturity and consistency.

## UI/UX Findings
### Strengths
- Role-based information architecture is clear. Each persona has a focused portal and navigation set.
- Trainer onboarding and attendance capture are operationally detailed and aligned with real-world audit needs.
- Trainer mobile UX is meaningfully better than the rest of the product, with cards, motion, bottom navigation, and small-screen awareness.
- Search, filtering, exports, and verification actions are available on most operational pages.
- Security-related guardrails are surfaced in UX, not just hidden in backend logic.
- Document and attendance workflows support review, rejection reasons, and re-submission loops.

### Friction Points
- The app does not have a unified design system. Public pages, admin tables, Ant Design cards, and trainer shadcn-style components feel like different products.
- Many admin flows still rely on browser `alert`, `prompt`, or `confirm` interactions instead of a consistent modal or toast system.
- Several pages are clearly static or partially mocked today, especially `DashboardHome`, `ActivityLogs`, `Subscriptions`, `PaymentTracking`, and parts of `FinancialReports` and `AccouNDAntDashboard`.
- There is duplicate or overlapping company onboarding logic across `VerifyAccount` and `CompanyOnboarding`.
- Route naming and redirect behavior can be confusing: `/login` redirects to `/`, while other flows still send users to `/login`.
- Status values vary in case and wording across the app, for example `Verified` vs `verified` vs `VERIFIED` and `Completed` vs `completed`.
- Desktop-heavy tables dominate admin and SPOC pages; outside the trainer portal, mobile ergonomics are comparatively weak.

### Recommendations
- Define one shared design language for all authenticated portals: typography, spacing, form treatment, table styling, and feedback states.
- Replace browser dialogs with reusable modal and toast components so approval, rejection, and destructive actions feel trustworthy and consistent.
- Label placeholder pages as upcoming or replace static data with live endpoints before those screens are relied on operationally.
- Unify onboarding into one company invite flow and one canonical login path.
- Normalize status enums and copy across frontend and backend to reduce UI edge cases and manual conditional logic.
- Treat `TrainerSchedule` and the verification pages as the next UX optimization target, with clearer progress state, inline validation, and recovery guidance.
- Bring responsive design patterns from the trainer portal back into selected SPOC and admin flows that are used in the field.

## Page Inventory
### Public and Authentication Pages

#### LandingPage
- Routes: `/`
- Audience: Public
- Maturity: Live / polished
- Purpose: Brand entry point for discovery, announcements, quick register CTAs, and login launch.
- Primary actions: browse hero, announcement, register, and footer sections; open login modal; navigate to student, trainer, or job registration.
- UI/UX note: This is the boldest visual surface in the app. It makes a strong first impression but is visually disconnected from the authenticated portal shell.

#### Login
- Routes: `/login` (redirects to `/`), `/login/super-admin`, `/login/spoc-admin`, `/login/accouNDAnt`, `/login/trainer`, `/login/spoc`
- Audience: All authenticated roles
- Maturity: Live / hybrid
- Purpose: Authenticate by role using email/password plus captcha, with optional Google and OTP support on selected flows.
- Primary actions: enter credentials and captcha; use Google sign-in where allowed; route to the correct dashboard after login.
- UI/UX note: The glass-style login card is distinctive, but it introduces another visual language and relies on `/login` redirect behavior that may feel indirect.

#### SignUp
- Routes: `/signup`
- Audience: Public
- Maturity: Live / basic
- Purpose: Create a generic account with name, email, and password.
- Primary actions: enter basic account details; validate password confirmation; return to the landing experience after signup.
- UI/UX note: Simple and clear, but far more generic than the richer trainer-specific onboarding flow.

#### ForgotPassword
- Routes: `/forgot-password`
- Audience: Existing users
- Maturity: Live
- Purpose: Recover access through captcha, OTP verification, and password reset.
- Primary actions: request OTP by email; verify OTP; set a new password.
- UI/UX note: The three-step progression is clear and calm; this is one of the cleaner utility flows in the app.

#### VerifyEmail
- Routes: `/verify-email/:token`
- Audience: Users confirming email
- Maturity: Live
- Purpose: Confirm email verification tokens and transition users back into login.
- Primary actions: read success or failure state; auto-redirect after successful verification.
- UI/UX note: Feedback is straightforward, though success still targets `/login`, which then redirects to the landing page.

#### PendingApproval
- Routes: `/pending-approval`
- Audience: Users with pending status
- Maturity: Live
- Purpose: Hold pending users outside of the app until admin approval is complete.
- Primary actions: read account status message; return to login/landing by logging out.
- UI/UX note: Purpose-built and easy to understand. Good example of process state being surfaced clearly.

#### Unauthorized
- Routes: `/unauthorized`
- Audience: Users who hit an invalid role/page combination
- Maturity: Live
- Purpose: Show permission failure and send the user back to a valid dashboard.
- Primary actions: review authorization message; navigate back through `/redirect`.
- UI/UX note: Minimal but functional. Could benefit from clearer role-specific recovery language.

#### RoleBasedRedirect
- Routes: `/redirect`
- Audience: Authenticated users
- Maturity: Live utility page
- Purpose: Resolve the correct landing route for the authenticated role and pending state.
- Primary actions: wait for role resolution; navigate to dashboard or pending state.
- UI/UX note: This is a routing utility more than a user-facing page, but it is central to the end-to-end experience.

#### VerifyAccount and CompanyOnboarding
- Routes: `/verify-account`, `/company-onboarding/:token`
- Audience: Invited company admins
- Maturity: Live / duplicated
- Purpose: Validate invite tokens and collect company setup details to activate a company account.
- Primary actions: validate the invite; enter company/admin details and upload an optional logo; create and activate the company record.
- UI/UX note: The single-task flow is good, but maiNDAining two similar invite surfaces increases UX and implemeNDAtion drift.

#### TrainerRegistration
- Routes: `/trainer-signup`
- Audience: Prospective trainers
- Maturity: Live / rich
- Purpose: Complete the trainer registration funnel from account creation through documents and agreement.
- Primary actions: create credentials and verify OTP; complete profile details; upload required documents and selfie; accept agreement and submit.
- UI/UX note: This is one of the most advanced flows in the app. It is strong operationally, but length and density make completion support critical.

#### VerificationPage
- Routes: `/verify`
- Audience: Internal QA or technical verification
- Maturity: Internal verification / QA
- Purpose: Test calendar, map, PDF, and upload integrations from one debug-style page.
- Primary actions: check component rendering; test PDF generation and uploads.
- UI/UX note: This is not a production business flow; it reads like an internal validation harness.

### Super Admin Governance and Master Data

#### DashboardHome / DashboardPage
- Routes: `/dashboard`, `/admin` (redirects to `/dashboard`)
- Audience: SuperAdmin
- Maturity: Mixed live shell + placeholder content
- Purpose: Provide a top-level operational summary and quick actions.
- Primary actions: review KPI cards; launch quick actions; scan recent activity.
- UI/UX note: The shell is clean, but current KPI values and activity feed are mostly placeholder rather than live analytics.

#### Companies
- Routes: `/companies`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Manage company records and initiate invite/onboarding flows.
- Primary actions: create invite; edit company; delete company with password confirmation; drill into company details.
- UI/UX note: Clear card-based entry into company management. This page balances overview and action well.

#### CompanyDetails
- Routes: `/companies/:id`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: View one company, its courses, and underlying colleges with edit/delete flows.
- Primary actions: inspect company profile; create or edit courses and colleges; delete nested entities with password confirmation.
- UI/UX note: Powerful admin surface with deep hierarchy control, but it is busy and best suited to desktop use.

#### CourseColleges
- Routes: `/companies/:companyId/courses/:courseId`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Manage colleges and departments inside a course context.
- Primary actions: search colleges within a course; expand departments; create, rename, or delete departments and colleges.
- UI/UX note: Strong drill-down page for hierarchy management. It favors operational completeness over simplicity.

#### CollegeDepartments
- Routes: `/companies/college/:id`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: List department cards for a selected college and reveal access/assignment context.
- Primary actions: review college summary; open department cards; see department count and completion progress.
- UI/UX note: This page improves hierarchy readability by flattening a complex structure into department cards.

#### SuperAdminCollegeDetails
- Routes: `/companies/college/:id/department/:departmentName`
- Audience: SuperAdmin
- Maturity: Live / hybrid
- Purpose: Audit one department's scheduled days, progress, and verification state.
- Primary actions: inspect day schedule cards; open day detail modal; manually approve or reject attendance when needed.
- UI/UX note: Good operational visibility, but still uses prompts and alerts for parts of the approval workflow.

#### SystemAccounts
- Routes: `/accounts`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Create, edit, inspect, and delete system users across roles.
- Primary actions: search users; open create/edit user modal; copy credentials; delete after password confirmation.
- UI/UX note: High-value admin utility with auto-refresh, but credential visibility and alert-based feedback deserve careful UX refinement.

#### PendingApprovals
- Routes: `/approvals`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Review pending trainer/user requests and approve individually or in bulk.
- Primary actions: approve one user; reject one user; approve all pending users.
- UI/UX note: Focused and easy to scan. This is a strong example of a single-purpose review queue.

#### CityManagement
- Routes: `/cities`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: MaiNDAin city master data and trainer distribution by city.
- Primary actions: add city; search and rename city; delete city; open trainer list by city.
- UI/UX note: Cleaner and more modern than older admin pages. The hero block creates better orieNDAtion than plain table screens.

#### CityDetails
- Routes: `/cities/:cityName`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Show all trainers associated with a selected city.
- Primary actions: review trainer list; navigate back to city management.
- UI/UX note: A straightforward reference page; useful, but purely list-driven.

#### Subscriptions
- Routes: `/subscriptions`
- Audience: SuperAdmin
- Maturity: Static placeholder
- Purpose: Display subscription and billing overview for companies.
- Primary actions: read plan/status table.
- UI/UX note: The page is simple but currently appears to be placeholder-only and not wired into live subscription management.

#### ActivityLogs
- Routes: `/logs`
- Audience: SuperAdmin
- Maturity: Static placeholder
- Purpose: Show audit log entries by user, role, action, and IP address.
- Primary actions: search logs; filter by role and action; export logs.
- UI/UX note: The UI structure is solid, but the current data is static and reads as a prototype rather than a production audit surface.
### Shared Operations and Oversight

#### TrainerList
- Routes: `/trainers`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Serve as the main trainer hub across approved, pending, verification, and deactivated states.
- Primary actions: switch trainer tabs by status; search trainers; approve pending signups; open profile or edit details.
- UI/UX note: One of the core power-user pages. Strong workflow support, but visually dense and best on large screens.

#### RejectedTrainers
- Routes: `/trainers/rejected`
- Audience: SuperAdmin
- Maturity: Live / basic
- Purpose: Review rejected trainer accounts and re-approve when needed.
- Primary actions: inspect rejected user table; re-approve a trainer.
- UI/UX note: Functional but very plain. The recovery loop exists, though the page is minimal compared with `TrainerList`.

#### TrainerProfile (admin view)
- Routes: `/trainers/:id`
- Audience: SuperAdmin
- Maturity: Live / hybrid
- Purpose: Audit one trainer in depth across profile, KYC, documents, bank data, schedule, and manual uploads.
- Primary actions: inspect profile and document state; upload missing documents on behalf of admin; review schedule and attendance context.
- UI/UX note: Powerful but sprawling. It mixes many responsibilities into one screen and would benefit from stronger section hierarchy.

#### TrainerDocuments
- Routes: `/documents`, `/spoc/documents`, `/accouNDAnt/documents`
- Audience: SuperAdmin, SPOCAdmin, AccouNDAnt
- Maturity: Live
- Purpose: Central document review surface for trainer compliance assets.
- Primary actions: search trainers; select a trainer; view files and avatars; approve or reject documents with reasons.
- UI/UX note: This is a key compliance screen. The card treatment is clearer than many table-heavy screens, though role expectations should be tightened because accouNDAnt access is read-only in practice.

#### TrainerActivity
- Routes: `/trainer-activity`
- Audience: SuperAdmin
- Maturity: Live
- Purpose: Review trainer attendance activity as an exportable time/location report.
- Primary actions: search and date-filter attendance activity; export Excel or PDF.
- UI/UX note: Useful reporting layer built on attendance data, but still very report-centric rather than investigative.

#### TrainerOverallAttendance
- Routes: `/attendance`, `/spoc/overall-attendance`
- Audience: SuperAdmin and SPOCAdmin
- Maturity: Live
- Purpose: Provide a cross-trainer attendance report with filters and exports.
- Primary actions: search by trainer/college/id; filter by date range; export Excel or PDF.
- UI/UX note: A clear audit/report page. The Ant Design table fits the reporting task well.

#### ComplaintList
- Routes: `/complaints`, `/spoc/complaints`
- Audience: SuperAdmin, SPOCAdmin, AccouNDAnt
- Maturity: Live
- Purpose: Show complaint tickets with filters for status, category, search, and date.
- Primary actions: filter ticket list; open complaint details.
- UI/UX note: The list is practical and adaptable across roles. Shared use across portals is efficient, but role-specific messaging could be clearer.

#### ComplaintDetails
- Routes: `/complaints/:id`
- Audience: SuperAdmin, assigned SPOC, AccouNDAnt (restricted), Trainer (restricted)
- Maturity: Live
- Purpose: Inspect and update one complaint, including status, notes, and attachments.
- Primary actions: read complaint content and attachment; change status; add admin remarks and internal notes.
- UI/UX note: A solid detail view with the right information density. Assign-to-admin behavior is still incomplete in the UI.

### SPOC Delivery Management

#### SpocDashboard
- Routes: `/spoc/dashboard`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Mixed live + placeholder
- Purpose: Provide a real-time overview of today's trainers, institutions, and attendance.
- Primary actions: review high-level cards; refresh live data; scan recent activity panel.
- UI/UX note: The top-level stats are connected to live schedule data, but recent activity and some counters are still placeholder-grade.

#### Scheduler
- Routes: `/spoc/schedule`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live / advanced
- Purpose: Run daily scheduling operations through dashboard, list, and calendar modes.
- Primary actions: view live dashboard cards; create or assign schedules; reschedule or delete schedules; bulk upload via Excel template.
- UI/UX note: This is the operational heart of the SPOC portal. Very capable, but the page is large and cognitively heavy.

#### SpocColleges
- Routes: `/spoc/colleges`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live
- Purpose: List colleges under management and support trainer assignment at the college level.
- Primary actions: browse colleges; open college detail page; assign trainers to a college.
- UI/UX note: Straightforward operational table. The trainer assignment modal is the real action surface here.

#### CollegeDetails
- Routes: `/spoc/college/:id`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live / hybrid
- Purpose: Review one college's days, trainers, hierarchy, and day-level verification state.
- Primary actions: inspect progress and day cards; open day modal; manually create or verify attendance for a day.
- UI/UX note: Useful for local oversight, but still uses prompts/alerts in important approval paths.

#### SpocTrainers
- Routes: `/spoc/trainers`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live
- Purpose: Review trainers by approval state and open richer trainer analytics or modal details.
- Primary actions: search trainers; filter by approved, pending, rejected, or all; open trainer profile modal.
- UI/UX note: Good operational list page with status tabs. The default-to-approved view matches the likely daily use case.

#### TrainerAnalytics
- Routes: `/spoc/trainers/:id/analytics`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live / advanced
- Purpose: Combine one trainer's analytics, assignment controls, monthly reporting, and bulk upload helpers.
- Primary actions: review attendance and report cards; assign or edit activity; bulk upload schedules.
- UI/UX note: Feature-rich but quite dense. This page would benefit from stronger visual grouping and progressive disclosure.

#### AttendanceVerification
- Routes: `/spoc/attendance`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live
- Purpose: Verify trainer check-in submissions and their associated attendance payload.
- Primary actions: filter by pending, approved, or rejected; search by trainer, college, or course; open detail modal and approve or reject.
- UI/UX note: Practical review queue with socket-driven refresh. Good for operational cadence, though prompts and alerts interrupt flow consistency.

#### GeoTagVerification
- Routes: `/spoc/geo-verification`
- Audience: SPOCAdmin and CollegeAdmin
- Maturity: Live
- Purpose: Review geo-tagged check-out evidence including distance, photos, signature, and rejection reasons.
- Primary actions: filter by verification status; search trainer or college; approve or reject check-out evidence.
- UI/UX note: One of the strongest operational review screens in the app. The card layout makes rich evidence easier to inspect than a table would.

### Trainer Self-Service Experience

#### TrainerDashboard
- Routes: `/trainer/dashboard`
- Audience: Trainer
- Maturity: Live / polished
- Purpose: Offer a mobile-first snapshot of upcoming sessions, completion stats, and recent activity.
- Primary actions: review KPI cards; open schedule calendar; open ID card when verified.
- UI/UX note: This is one of the most polished screens in the product and the clearest example of a cohesive modern mobile UX.

#### TrainerSchedule
- Routes: `/trainer/schedule`
- Audience: Trainer
- Maturity: Live / advanced
- Purpose: Drive the full schedule view plus attendance submission workflow.
- Primary actions: switch between list and calendar modes; check in with location and student attendance; generate or upload attendance PDF evidence; check out with geo-tagged photos and media.
- UI/UX note: Operationally comprehensive and clearly critical. It is also the most complex single UX surface and a prime candidate for simplification work.

#### TrainerPaySlips
- Routes: `/trainer/pay-slips`
- Audience: Trainer
- Maturity: Live
- Purpose: View and download personal payslips.
- Primary actions: review payout cards; download PDF payslip.
- UI/UX note: Simple and effective self-service page with low cognitive load.

#### TrainerProfile (self view)
- Routes: `/trainer/profile`
- Audience: Trainer
- Maturity: Live / critical
- Purpose: Manage personal profile, upload documents, view verification status, and submit for approval.
- Primary actions: edit profile fields; upload or re-upload documents; view rejection reasons; submit profile for verification.
- UI/UX note: This page is mission-critical because the rest of the trainer portal is locked until verification completes. The lock messaging is helpful, but the page is dense.

#### TrainerComplaints
- Routes: `/trainer/complaints`
- Audience: Trainer
- Maturity: Live
- Purpose: Submit complaints or feedback, optionally anonymously, with attachments.
- Primary actions: choose complaint vs feedback; set category and priority; attach a file and submit.
- UI/UX note: Clear form design with good field grouping. This page benefits from the simpler mobile-first composition used across the trainer portal.
### Finance and AccouNDAnt Experience

#### SalaryCalculation
- Routes: `/salary`, `/accouNDAnt/salary`
- Audience: SuperAdmin and AccouNDAnt
- Maturity: Live
- Purpose: Calculate salaries by month, adjust daily rates, process payments, and generate payslips.
- Primary actions: calculate salary for a selected month; edit trainer daily rate; mark a payment as paid; generate or send payslips.
- UI/UX note: One of the strongest finance pages because it combines live data with concrete actions and export output.

#### PaymentTracking
- Routes: `/payments`, `/accouNDAnt/payments`
- Audience: SuperAdmin and AccouNDAnt
- Maturity: Static placeholder
- Purpose: Display payment history and transaction metadata.
- Primary actions: review transaction table.
- UI/UX note: Useful layout foundation, but currently reads as sample data rather than live payment tracking.

#### FinancialReports
- Routes: `/financial-reports`, `/accouNDAnt/financial-reports`
- Audience: SuperAdmin and AccouNDAnt
- Maturity: Mixed live + placeholder
- Purpose: Surface payout totals, pending salary summaries, and recent transactions.
- Primary actions: read stat cards; review recent transaction list; download report.
- UI/UX note: Transactions are wired in, but trend cards and comparisons are still largely mocked.

#### AccouNDAntDashboard
- Routes: `/accouNDAnt/dashboard`
- Audience: AccouNDAnt
- Maturity: Mixed live shell + placeholder stats
- Purpose: Give accouNDAnts a concise home screen and shortcut cards into salary and payment flows.
- Primary actions: open salary, payment, report, or bank detail pages; use quick action cards.
- UI/UX note: Good navigation shell, but dashboard numbers should be backed by live data before being trusted operationally.

#### AccouNDAntBankDetails
- Routes: `/accouNDAnt/bank-details`
- Audience: AccouNDAnt
- Maturity: Live
- Purpose: Provide a read-only bank detail table for trainer payout processing.
- Primary actions: search trainer by name, id, or email; review banking details.
- UI/UX note: Appropriately simple and task-oriented. Read-only treatment matches the accouNDAnt use case well.

## Shared Surfaces and Reusable UI
- `MainLayout` and `Sidebar`: shared desktop shell for admin, SPOC, and accouNDAnt portals. Navigation is role-filtered and includes settings plus logout affordances.
- `MobileTrainerLayout` and `MobileBottomNav`: trainer portal gets a dedicated mobile framing layer and bottom navigation, making it the most field-friendly role experience.
- `NotificationBell`: shared top-bar notification affordance supports portal awareness even though some dashboards still use placeholder content.
- `LoginModal`: lets the public landing page feel like a single-page entry experience instead of forcing a hard page transition.
- `CompanyModal`, `AddCompanyModal`, `CollegeModal`, `CourseModal`: most admin content creation is modal-driven, which keeps list pages stable but can create long-form dialog fatigue.
- `AssignTrainersModal` and `TrainerProfileModal`: support local operations in the SPOC portal without sending users away from their current table context.
- `DayDetailsModal`: used in college drill-down flows to inspect and act on one day/session at a time.
- `PasswordConfirmationModal`: adds a useful safety layer before destructive admin actions like deleting users or companies.
- `IDCardModal`: trainer-specific overlay that turns verification approval into a visible milestone and self-service artifact.
- `SettingsModal`: provides cross-role account management from the sidebar, though behavior differs for trainer vs non-trainer users.

## Closing Summary
The product already supports a real end-to-end operating loop: discovery, onboarding, scheduling, field attendance capture, verification, payroll, and complaints. The biggest opportunity is not adding new pages, but unifying the UI system and tightening a few critical workflows so the existing breadth feels like one coherent application.
