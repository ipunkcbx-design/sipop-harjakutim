# SIPOP V1 — Authentication and Authorization Regression Audit

Date: 2026-12-19  
Branch: `audit/pm-osp-ritel-schema-review`  
Supabase project: `engyuzaleykweuymexso`  
Scope: read-only catalog and RLS policy inspection. No login session was initiated and no database data was changed.

## 1. Executive result

**Configuration inspection completed; end-to-end login regression remains NOT RUN.**

The inspected tables have RLS enabled:
- `sipop_user_access`
- `pm_schedule`
- `trx_form_bb`

All listed policies on these tables target the `authenticated` database role. This confirms that database access is intended to be controlled after authentication, but it does not prove the Google login UI, OAuth redirect, session persistence, or actual account experience works in a browser.

## 2. Observed policy behavior

### `sipop_user_access`

Observed policies:
- `SIPOP users can read their own access`: SELECT requires an active row whose email matches the JWT email.
- `PM admin can read active technician directory`: SELECT allows the designated admin identity to read active technician rows.

Implications:
- An account without an active access row should not obtain the normal self-access row through this policy.
- This is a database authorization observation, not proof that the frontend handles missing/inactive access safely.
- Role registry access is not a general directory read for all users.

### `pm_schedule`

Observed policies:
- INSERT, DELETE and the Admin UPDATE policy use a hardcoded email identity check for `jakban.harjakutim@gmail.com`.
- SELECT allows that designated identity or the email assigned in `pelaksana_email`.
- Technician ticket UPDATE requires the JWT email to match `pelaksana_email`, and the current `ticket_status` to be ASSIGNED or IN_PROGRESS. The new status must be IN_PROGRESS or SUBMITTED.

Implications:
- Admin identity in these PM schedule policies is not derived from the `sipop_user_access.role` value. A change to the Admin account email/identity must be reviewed against these policies.
- Assigned-user ticket access is email-bound at the database layer.
- The status transition guard should be exercised using dedicated test fixtures before any release.

### `trx_form_bb`

Observed policies:
- SELECT is available to active users with role admin, technician or noc.
- Ticket-based INSERT requires an active technician, matching creator email, a non-null ticket, an assigned/in-progress ticket belonging to that technician, and matching WO/POP/technician fields.
- A separate standalone INSERT policy exists for a designated test account and requires a null ticket.
- UPDATE allows active Admin or an active Technician who created the report or is assigned to its linked ticket; technician updates also require matching `updated_by_email`.

Implications:
- PM ISP Form BB is not a generic insert endpoint for every authenticated account.
- The standalone test-account exception is a special-case policy and should be reviewed separately before production expansion.
- NOC has SELECT access to Form BB under the observed policy but is not included in the technician/Admin UPDATE branches.

## 3. Findings requiring attention

### AUTH-FIND-01 — Admin identity coupling in PM schedule

**Severity: P1 review item; not confirmed as a defect.**

PM schedule Admin insert/update/delete/select policies identify Admin using the literal email `jakban.harjakutim@gmail.com`. This differs from the role-registry pattern used by some Form BB policies.

Risk:
- If the designated Admin email changes, or if multiple Admin accounts are expected, PM schedule authorization may not follow the role registry.

Required follow-up:
- Confirm the intended Admin account and whether PM schedule should support one designated Admin or all active Admin-role users.
- Do not change the policies until this business rule is confirmed and a separate migration/test plan is approved.

### AUTH-FIND-02 — Standalone Form BB test-account exception

**Severity: P1 review item.**

The `insert_bb_standalone_test_account` policy allows a special designated account to insert a Form BB row without `ticket_id`, provided the account is active and has Technician role.

Required follow-up:
- Confirm whether this exception is still needed for production operations or is retained only for testing.
- Do not remove it until its use is verified and an alternative workflow is approved.

### AUTH-FIND-03 — End-to-end authentication not exercised

**Severity: P0 test still outstanding.**

This audit did not sign into the hosted site. The Google OAuth flow, callback URL, token/session refresh, logout, browser-back behavior and Android WebView/browser behavior remain unverified.

Required manual evidence:
- Admin Google login success.
- Technician Google login success.
- Inactive/unregistered account denied operational access.
- Refresh and direct-link behavior.
- Logout and browser-back behavior.
- Screenshot or recording with secrets and personal data hidden.

## 4. Regression status

| Test ID | Test | Result | Evidence / note |
|---|---|---|---|
| AUTH-01 | Login page loads | NOT RUN | Requires browser/device test |
| AUTH-02 | Admin Google login | NOT RUN | Requires authorized Admin account |
| AUTH-03 | Technician Google login | NOT RUN | Requires authorized Technician account |
| AUTH-04 | Inactive/unregistered account denied | NOT RUN | Requires controlled test account |
| AUTH-05 | Refresh/deep link session behavior | NOT RUN | Requires browser/device test |
| AUTH-06 | Logout/browser-back protection | NOT RUN | Requires browser/device test |
| AUTH-07 | UI permissions agree with RLS | PARTIAL | Policy definitions inspected; UI actions not exercised |

No test is marked PASS based solely on policy inspection.

## 5. Safe next test sequence

1. Confirm the currently designated Admin account and a dedicated Technician test account.
2. Open the production URL in a normal browser session; first perform login-page and navigation checks only.
3. Sign in as Admin and record the visible role and authorized menu items.
4. Sign out fully; sign in as Technician and repeat.
5. Use a controlled inactive/unregistered test account only if one is available and approved.
6. Verify refresh, direct-link and logout behavior.
7. Compare visible actions with the observed RLS rules; do not attempt destructive actions against live operational data.
8. If an authorization defect appears, capture the request/error details with tokens and personal information redacted.

## 6. Explicit non-actions

This audit did not:
- change RLS policies or grants;
- create, update, delete or inspect individual user records;
- access or export credentials, OAuth tokens or service keys;
- perform Google login or alter OAuth configuration;
- create test users or modify account roles;
- change frontend code or deploy to production.

## 7. Gate decision

**Authentication and authorization gate: OPEN / NOT YET PASSED.**

The database policy configuration has been inspected, but real browser login and role-based UI regression evidence is still required. Do not declare SIPOP V1 stable or deploy an auth-related change until the P0 tests are executed and pass.


## 8. User-reported test evidence update — 2026-12-19

The user reported that Google Admin login succeeded and the dashboard appeared normal.

| Test ID | Test | Result | Evidence / note |
|---|---|---|---|
| AUTH-01 | Login page loads | PASS (user-reported) | User proceeded through Admin login; separate screenshot/build details not supplied. |
| AUTH-02 | Admin Google login | PASS (user-reported) | User confirmed: “login admin berhasil dan normal”. |

Scope limitation: this report supports the Admin login path and normal dashboard appearance for the user's test session only. It does not establish Technician login, inactive-account denial, refresh/deep-link persistence, logout/browser-back protection, or full role-to-RLS agreement. Those tests remain NOT RUN.


### Technician login result — 2026-12-19

The user reported that Technician login also completed successfully (“Login teknisi juga lancar”).

| Test ID | Test | Result | Evidence / note |
|---|---|---|---|
| AUTH-03 | Technician Google login | PASS (user-reported) | User confirmed Technician login was successful. No screenshot, account identifier, or device/build details were supplied. |

Scope limitation: this confirms the reported Technician login path only. It does not yet confirm the complete Technician menu/role restrictions, backend denial for unassigned tickets, inactive-account denial, refresh/deep-link persistence, or logout/browser-back behavior. Those remain NOT RUN.


### Role-based UGC delete control — 2026-12-19

The user reported that the Technician interface does not allow deleting a PM UGC project. Record this as a UI-level result only:

| Test ID | Test | Result | Evidence / note |
|---|---|---|---|
| UI-ROLE-UGC-DELETE | Technician cannot see/use the project delete action in the UI | PASS (user-reported) | User confirmed Technician cannot delete a UGC project from the interface. |
| RLS-UGC-DELETE-TECH | Database rejects Technician DELETE on `trx_pm_ugc_reports` | FAIL / SECURITY GAP | Read-only inspection on 2026-12-19 found permissive policy `pm_ugc_reports_delete_admin_technician` for active Admin OR Technician. The database policy therefore authorizes Technician DELETE. |

**Important:** UI hiding/disablement does not enforce database authorization. The UI observation must not be treated as proof that UGC project deletion is Admin-only. Because parent deletion cascades child metadata and may leave Storage objects orphaned, do not test this by deleting a real project. This discrepancy requires a separately approved security fix: change the parent DELETE policy to Admin-only (or approved soft-delete design), then verify cascade and Storage lifecycle with isolated test fixtures before production deployment. No policy or data was changed during this audit.


## 9. Approved remediation — PM UGC project DELETE Admin-only

The user approved restricting PM UGC parent-project deletion to Admin accounts only.

### Change applied
- Migration version: `20261219121506`
- Migration name: `admin_only_pm_ugc_project_delete`
- SQL file: `supabase/migrations/20261219121506_admin_only_pm_ugc_project_delete.sql`
- Migration commit on audit branch: `2b5622d77c93aa308fae12db31171ef34a696853`
- Live Supabase migration was applied successfully.
- Previous policy `pm_ugc_reports_delete_admin_technician` was dropped.
- New policy `pm_ugc_reports_delete_admin_only` allows DELETE only when the JWT email matches an active `admin` row in `sipop_user_access`.
- Technician INSERT and UPDATE policies were not changed. SELECT policies, child-table policies, Storage policies, data and project records were not changed.

### Verification
A read-only catalog query after migration confirmed:
- RLS remains enabled on `trx_pm_ugc_reports`.
- Exactly one DELETE policy is present for this table: `pm_ugc_reports_delete_admin_only`.
- The policy condition checks matching JWT email, `is_active = true`, and `role = 'admin'`.

This verifies the deployed policy definition, not an end-to-end impersonation test using Admin and Technician sessions. The runtime negative test (Technician DELETE denied) and positive test (Admin DELETE permitted) remain NOT RUN. Do not test by deleting a real project; use isolated test fixtures only.

### Remaining lifecycle caveat
Admin-only DELETE does not solve the previously documented Storage orphan risk. Parent deletion can cascade child metadata while physical Storage objects remain. Admin project deletion should remain operationally restricted until a coordinated archive/soft-delete or Storage cleanup-and-recovery workflow is approved and tested. No Storage objects were deleted or modified by this migration.


### Post-remediation Technician UGC smoke check — 2026-12-19

The user reported that after the Admin-only DELETE policy change, SIPOP was refreshed and the Technician workflow remained as expected (“Oke sudah sesuai.. aman”).

| Check | Result | Evidence / note |
|---|---|---|
| Technician UGC UI/operational workflow after policy migration | PASS (user-reported) | User confirmed the application remained normal and aligned after refresh. |
| Technician DELETE denied by database under an authenticated Technician JWT | NOT RUN | No direct authenticated DELETE attempt or backend denial response was captured. |
| Admin DELETE permitted by database | NOT RUN | No live deletion test was performed; real project deletion is intentionally avoided due to Storage lifecycle risk. |

No project data or Storage object was deleted during this smoke check. Keep destructive project deletion restricted to Admin and operationally controlled until the coordinated archive/Storage recovery process is defined.
