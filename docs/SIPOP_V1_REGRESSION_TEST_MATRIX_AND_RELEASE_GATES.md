# SIPOP V1 — Regression Test Matrix and Release Gates

Date: 2026-12-19  
Branch: `audit/pm-osp-ritel-schema-review`  
Status: **TEST PLAN ONLY — execution evidence not yet recorded**

## 1. Purpose

This matrix defines the minimum regression checks required before declaring SIPOP V1 stable or releasing a change to production. It is designed for controlled manual execution by Admin and Technician accounts, with read-only verification wherever possible.

**Important:** A test is not PASS merely because a screen loads. Record the test account role, environment, timestamp, test data identifier, expected result, actual result, evidence, and tester. Use dedicated test records where write actions are required. Do not use real operational records as test fixtures.

## 2. Result vocabulary

- **NOT RUN** — no test execution evidence recorded.
- **PASS** — expected result observed and evidence retained.
- **FAIL** — actual result differs from expected result.
- **BLOCKED** — test cannot safely proceed due to missing test account, environment, fixture, or dependency.
- **NOT APPLICABLE** — approved reason documented.

No result is pre-filled as PASS. All checks start as NOT RUN.

## 3. Test matrix

### A. Authentication and access

| ID | Priority | Role / setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| AUTH-01 | P0 | Logged out | Open SIPOP login page | Login page loads without blank screen or console-blocking error | NOT RUN |
| AUTH-02 | P0 | Valid Admin Google account | Sign in | Correct account reaches authorized SIPOP landing page | NOT RUN |
| AUTH-03 | P0 | Valid Technician Google account | Sign in | Correct account reaches authorized Technician experience | NOT RUN |
| AUTH-04 | P0 | Inactive/unregistered account | Attempt sign in/access | No operational access is granted | NOT RUN |
| AUTH-05 | P1 | Signed-in user | Refresh page and reopen a deep link | Session behavior is consistent; unauthorized route is not exposed | NOT RUN |
| AUTH-06 | P1 | Signed-in user | Sign out, then use browser back | Protected data is not left accessible as an authenticated session | NOT RUN |
| AUTH-07 | P1 | Admin and Technician | Compare visible actions and direct access | UI and RLS permissions agree; hiding a button is not the only control | NOT RUN |

### B. Navigation and responsive layout

| ID | Priority | Setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| UI-01 | P0 | Android phone | Open main menu and visit each approved V1 menu item | Menu opens, labels/icons are visible, and navigation works | NOT RUN |
| UI-02 | P0 | Laptop/desktop | Open dashboard and main menus | No overlapping, clipped, excessively stretched, or disordered layout | NOT RUN |
| UI-03 | P1 | Android phone | Rotate or resize viewport where supported | Content remains usable; no critical controls become unreachable | NOT RUN |
| UI-04 | P1 | Any role | Open a report then return to list | Navigation returns to a valid screen without stale overlay or blank state | NOT RUN |
| UI-05 | P1 | Slow network | Navigate between modules | Loading/error states are understandable; page does not silently appear saved | NOT RUN |

### C. PM ISP / Form BB

| ID | Priority | Role / setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| ISP-01 | P0 | Admin | Open PM schedule list | Existing schedule records load and retain their values | NOT RUN |
| ISP-02 | P0 | Admin | Create or assign a dedicated test PM ticket | Ticket is saved with correct POP, date, WO and assignee | NOT RUN |
| ISP-03 | P0 | Assigned Technician | Open assigned ticket and start work | Only permitted ticket actions are available; status transition is valid | NOT RUN |
| ISP-04 | P0 | Assigned Technician | Open Form BB from ticket | Form is linked to the correct `pm_schedule.id` through `ticket_id` | NOT RUN |
| ISP-05 | P0 | Technician | Save a dedicated test Form BB | Form data persists and ticket submission state is updated as designed | NOT RUN |
| ISP-06 | P0 | Unassigned Technician | Attempt to open/submit another technician's ticket | Unauthorized update is rejected by backend policy | NOT RUN |
| ISP-07 | P1 | Admin | Review saved report and PDF link | Existing report history and PDF reference remain accessible | NOT RUN |
| ISP-08 | P1 | Admin/Technician | Verify finding display | Existing `trx_temuan` integration and labels remain consistent | NOT RUN |

### D. PM UGC — stages 1–4 and PDF

| ID | Priority | Role / setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| UGC-01 | P0 | Admin | Open PM UGC project list | Existing project list loads; no accidental reset or missing project | NOT RUN |
| UGC-02 | P0 | Admin/Technician | Select a dedicated test project in each applicable stage | Correct project is selectable and stage context is retained | NOT RUN |
| UGC-03 | P0 | Authorized user | Save Stage 1 test data | Save completes and data remains after reload | NOT RUN |
| UGC-04 | P0 | Authorized user | Save Stage 2 test data | Save completes; related records are attached to the correct parent project | NOT RUN |
| UGC-05 | P0 | Authorized user | Open Stage 3 and select the same project | Project selection works and displays the correct project | NOT RUN |
| UGC-06 | P0 | Authorized user | Save Stage 3 cutover test data | Save completes and the correct project/stage data is persisted | NOT RUN |
| UGC-07 | P0 | Authorized user | Complete Stage 4 test flow | Stage progression and completion state follow the approved workflow | NOT RUN |
| UGC-08 | P0 | Technician | Upload evidence, refresh, and reopen the project | Uploaded photo remains visible and is associated with the correct report/object | NOT RUN |
| UGC-09 | P1 | Technician | Simulate temporary network interruption during a test upload | UI communicates pending/failure state; no false success; recovery behavior is documented | NOT RUN |
| UGC-10 | P0 | Admin | Export finalized PM UGC PDF | PDF opens and contains correct project, stage, flow, map/route and evidence per approved format | NOT RUN |
| UGC-11 | P1 | Admin | Compare PDF with saved source data | No stale project data, missing evidence, or cross-project mixing | NOT RUN |
| UGC-12 | P0 | Admin | Inspect delete/archive controls without confirming destructive action | Destructive behavior is clearly identified; no report or file is deleted during test | NOT RUN |

### E. FOC and FOT incident reports

| ID | Priority | Role / setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| INC-01 | P0 | Technician | Create a dedicated FOC test incident | Incident saves with generated/entered incident number and required fields | NOT RUN |
| INC-02 | P0 | Technician | Upload FOC photo evidence | File and metadata are linked to the correct FOC report | NOT RUN |
| INC-03 | P0 | Technician | Create a dedicated FOT test incident | Incident saves with correct device/service and fault details | NOT RUN |
| INC-04 | P0 | Technician | Upload FOT evidence | File and metadata are linked to the correct FOT report | NOT RUN |
| INC-05 | P0 | Admin and Technician | Open incident archive | Access matches the approved role matrix; current broad FOT SELECT behavior is explicitly acknowledged until separately remediated | NOT RUN |
| INC-06 | P1 | Admin | Open report details and PDF/documentation | Correct incident's report and attachments are displayed | NOT RUN |
| INC-07 | P0 | Technician | Attempt to update/delete records outside allowed scope | Backend authorization rejects forbidden actions | NOT RUN |

### F. Report history, dashboard and daily report

| ID | Priority | Setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| HIST-01 | P1 | Admin | Open monthly PM history | Correct month and records display; pagination/filter does not mix months | NOT RUN |
| HIST-02 | P1 | Admin | Open manually maintained legacy PDF link | Link opens the intended document; no automatic Drive-link assumption | NOT RUN |
| DASH-01 | P1 | Admin | Open dashboard | Counts and status labels agree with underlying records and defined business rules | NOT RUN |
| HARIAN-01 | P1 | Authorized user | Open and save a dedicated Report Harian test record | Record persists and is not duplicated on refresh/retry | NOT RUN |

### G. Storage and data integrity

| ID | Priority | Setup | Test action | Expected result | Result |
|---|---|---|---|---|---|
| DATA-01 | P0 | Test report | Save parent and child records | Foreign-key relationships point to the intended parent | NOT RUN |
| DATA-02 | P0 | Test evidence | Upload then reload evidence | Storage object and metadata both remain available | NOT RUN |
| DATA-03 | P0 | Test evidence | Verify a different user's private file URL without deleting or modifying it | Access is allowed/denied exactly as the approved policy requires | NOT RUN |
| DATA-04 | P1 | Admin | Compare evidence metadata to Storage inventory | Missing/unreferenced objects are reported for review; no automatic cleanup | NOT RUN |
| DATA-05 | P0 | Test-only fixture | Attempt duplicate submission/retry | No duplicate parent or child record is created, or duplicate behavior is explicitly controlled | NOT RUN |

## 4. Execution record template

Copy one record per test execution:

| Field | Value |
|---|---|
| Test ID | |
| Environment / URL | |
| Date and time (timezone) | |
| Tester and role | |
| Test fixture / record ID | |
| Build commit / version | |
| Result (PASS / FAIL / BLOCKED / N/A) | |
| Expected result | |
| Actual result | |
| Evidence link / screenshot | |
| Defect reference | |
| Retest result and date | |

Do not put passwords, access tokens, service-role keys, or private customer data in evidence or issue descriptions.

## 5. Severity and release gates

### P0 — release blockers

Any P0 failure blocks V1 release or production deployment of the related change. Examples:
- Admin or Technician cannot sign in or is assigned the wrong access.
- Existing project/report data is missing, cross-linked, or overwritten.
- PM ISP ticket assignment/submission is broken.
- PM UGC stage save, project selection, evidence persistence, or finalized PDF is broken.
- FOC/FOT report or evidence is inaccessible to its intended user or exposed beyond approved access.
- RLS permits unauthorized writes or destructive actions.

### P1 — required before declaring V1 stable

P1 failures must be fixed or accepted in writing with owner, impact and target date before the V1 stability declaration. Examples:
- Dashboard count discrepancy.
- History navigation or PDF link issue.
- Responsive layout defect that does not block core work.
- Recoverable loading or retry issue with clear user feedback.

### Release gate checklist

- [ ] All P0 tests executed with evidence.
- [ ] All P0 tests PASS.
- [ ] All P1 tests executed, or explicitly BLOCKED/N/A with reason and owner.
- [ ] No unresolved data-integrity or authorization defect.
- [ ] PM UGC evidence and PDF verified after refresh/reopen.
- [ ] Existing protected modules regression-tested.
- [ ] Backup and rollback method confirmed for the exact release.
- [ ] Deployment commit and environment recorded.
- [ ] Admin acceptance recorded.
- [ ] Production smoke test completed after deployment without using destructive actions.

## 6. Safe test execution sequence

1. Confirm the exact build/branch and target environment.
2. Use dedicated test accounts and synthetic records where possible.
3. Start with authentication and read-only navigation checks.
4. Run write tests only with explicit test fixtures and known cleanup/recovery steps.
5. Test photo upload and reload; verify both database metadata and Storage object.
6. Test PM UGC stages sequentially using one dedicated test project.
7. Verify PDF output against that same test project.
8. Run FOC/FOT tests independently.
9. Review logs and authorization outcomes.
10. Record results and defects; do not deploy while any P0 is failing.

## 7. Known limitations and separate security work

This regression matrix does not remediate existing security findings. The following require a separate scoped review and approval:
- FOT overlapping permissive SELECT policies.
- FOC Storage own-folder delete policy versus Admin-only metadata deletion.
- Broad anonymous table grants on FOC/FOT tables (validate anonymous use before any revoke).
- Public SELECT policy on `pm_history_2026`.
- Existing `trx_temuan` permissive policies.
- UGC parent deletion and Storage orphan lifecycle.
- Migration ledger/source-file reconciliation.

Do not change RLS, grants, triggers, bucket settings, production data, or migration history as part of test execution without separate authorization.

## 8. Definition of V1 stable

SIPOP V1 may be declared stable only when all P0 tests pass with reproducible evidence, P1 exceptions are documented and accepted, protected workflows remain intact, and the exact deployed commit has a tested rollback path.

**Current status: NOT RUN.** This document defines the test plan; it is not evidence that the application has passed these tests.
