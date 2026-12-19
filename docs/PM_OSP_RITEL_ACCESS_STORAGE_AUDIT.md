# PM OSP/Ritel audit — access-control and storage checkpoint

**Review type:** read-only inspection of live Supabase policies, grants, bucket settings, migration history, and PM ticket columns. No database or application changes were made.

## 1. Existing PM ISP ticket model

Live `pm_schedule` has dedicated ticket fields:
- `pelaksana_email`
- `ticket_status`
- `ticket_assigned_at`
- `ticket_started_at`
- `ticket_submitted_at`

Its RLS includes:
- Admin identity check for schedule insert/update/delete.
- SELECT for admin or assigned email.
- UPDATE for the assigned email while ticket is ASSIGNED/IN_PROGRESS, with a constrained transition to IN_PROGRESS/SUBMITTED.

This is a useful reference pattern for a new PM Network ticket flow, but PM OSP/Ritel should use a separate schedule/ticket table and policies so that the PM ISP path remains untouched.

## 2. FOC/FOT table RLS findings

### FOC
- Report SELECT: active Admin/Technician.
- Report INSERT: active Admin/Technician and `created_by` must match JWT email.
- Report UPDATE: any active Admin/Technician; no owner/assignee restriction is visible in the policy.
- Report DELETE: Admin only.
- Documentation INSERT: active Admin/Technician, `uploaded_by` must match JWT email, and parent report must exist.
- Documentation SELECT: active Admin/Technician.
- Documentation DELETE: Admin only.

### FOT
- Report INSERT: active SIPOP user and `created_by` must match JWT email.
- Report SELECT has overlapping permissive policies. One is own-or-admin, but another grants SELECT to every active SIPOP user. Because permissive policies are OR-combined, the effective result is all active users can read all FOT reports.
- Report UPDATE: any active Admin/Technician; no owner/assignee restriction is visible.
- Report DELETE: Admin only (two overlapping Admin delete policies).
- Documentation INSERT: active Admin/Technician, uploader email must match JWT email, and parent report must exist.
- Documentation SELECT also has overlapping permissive policies: an all-active-user policy makes the effective access broader than the own-or-admin policy.
- Documentation DELETE: Admin only.

**Security implication:** FOT's own-or-admin read policy is not an effective restriction while the broader all-active-user SELECT policy remains. FOC and FOT both permit any active technician to update report rows. This may be intentional team-wide collaboration, but it is not an assigned-ticket-only model. Do not silently change existing behavior as part of PM OSP/Ritel work.

## 3. Storage bucket policies and configuration

Both buckets are private:
- `gangguan-foc-dokumentasi`: 10 MiB limit; JPEG/PNG/WebP.
- `gangguan-fot-dokumentasi`: 20 MiB limit; JPEG/PNG/WebP/PDF.

Storage policies:
- FOC upload: authenticated active Admin/Technician; first folder must match JWT email.
- FOC read: active Admin/Technician for the bucket.
- FOC delete policies overlap: one Admin-only policy and another permits deletion from the user's own folder or Admin. Since policies are permissive/OR-combined, a technician can delete objects in their own folder even though the documentation metadata DELETE policy is Admin-only. This can leave metadata pointing to a missing object if UI/server behavior diverges.
- FOT upload: active SIPOP user and first folder must match JWT email; policy does not restrict role specifically to Admin/Technician.
- FOT read: active Admin/Technician.
- FOT delete: Admin only.
- FOT also has a separate own-folder PDF upload policy.

## 4. Table grants observation

RLS is enabled on the inspected tables. However, `anon` has SQL table privileges (including CRUD privileges) on FOC/FOT report and documentation tables, while the observed policies target `authenticated`. Current RLS therefore remains the effective barrier for anonymous access, but the broad grants are unnecessary exposure and should be reviewed. Revoke/grant changes must be planned and tested separately; no grants were changed during this audit.

## 5. PM OSP/Ritel design requirements derived from audit

For the new PM Network module:
1. Use a dedicated schedule/ticket table; do not add PM OSP/Ritel ticket states or columns to `pm_schedule`.
2. Admin creates/assigns tickets; technician can read only tickets assigned to their JWT email.
3. Technician can submit/update only the assigned ticket and only through permitted status transitions.
4. Inspection rows must bind to a valid schedule/ticket and the assigned technician identity must come from JWT, not a client-supplied name.
5. Admin can review and create follow-up actions; technician cannot reassign tickets or change ownership.
6. Attachment metadata and storage object policies must share the same owner/assignment checks. Deletion policy and metadata deletion must be consistent.
7. Test permissive-policy OR behavior explicitly; a narrow policy does not restrict access if a broader permissive policy remains.
8. Revoke unnecessary `anon` table grants in a separate controlled security change after validating all current public/anonymous flows.

## 6. Migration history reconciliation

Live migration history includes 40+ migrations through `20261219075657_create_pm_archive_reconciliation`, including the FOC/FOT, PM UGC, and ticket/security changes. The checked-in `supabase/migrations/` directory still contains only four SQL files. Repository migration history therefore remains incomplete and must be reconciled before new schema work or recovery procedures.

**No production data, schema, RLS policy, grants, storage policy, bucket, authentication, PM ISP, or PM UGC behavior was changed.**
