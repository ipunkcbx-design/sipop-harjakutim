# PM UGC Relationship, Storage, and Trigger Audit — Read-only

Date: 2026-12-19  
Repository: `ipunkcbx-design/sipop-harjakutim`  
Branch: `audit/pm-osp-ritel-schema-review`  
Supabase project: `engyuzaleykweuymexso`

## Scope and safety

Read-only inspection of live public-schema foreign keys, triggers, PM UGC RLS policies, Storage bucket/policies, and aggregate metadata/object reconciliation. No records, files, schema, policies, grants, or application code were modified.

## 1. PM UGC relational structure

The live schema confirms `trx_pm_ugc_reports` is the parent record for the UGC project. Child records include objects, actions, evidence, cables, progress, daily updates, survey items/routes, service impacts, as-built items, core mappings, completion evidence, and incident impacts.

Observed FK delete behavior:
- Most child records reference their parent report or object with `ON DELETE CASCADE`.
- `trx_pm_ugc_completion_evidence.asbuilt_item_id` references `trx_pm_ugc_asbuilt_items.id` with `ON DELETE SET NULL`.
- Completion evidence also references the parent report with `ON DELETE CASCADE`.
- This means deleting a report removes its related database metadata rows. It does not itself delete physical files from Supabase Storage.

No PM UGC foreign key to `pm_schedule` was observed. PM UGC therefore remains structurally separate from the PM ISP schedule/ticket flow.

## 2. Trigger boundary

The only trigger returned by the inspection for `pm_schedule` and `trx_pm_ugc%` tables is:
- `pm_schedule` BEFORE UPDATE: `trg_guard_pm_ticket_assignee_update` → `guard_pm_ticket_assignee_update()`.

No trigger was returned on the inspected PM UGC tables. The ticket guard is scoped to PM ISP `pm_schedule`, not PM UGC.

## 3. PM UGC Storage

Bucket:
- ID: `pm-ugc-dokumentasi`
- Private: true
- Maximum file size: 10 MiB
- Allowed MIME types: JPEG, PNG, WebP

Aggregate reconciliation at inspection time:
- Storage objects in bucket: 37
- Metadata rows in `trx_pm_ugc_evidence`: 0
- Metadata rows in `trx_pm_ugc_completion_evidence`: 35
- Completion-evidence metadata rows without matching Storage object: 0
- Objects without a matching row in either inspected metadata table: 2

The two unreferenced Storage objects are reported only as an aggregate here; no file was opened, renamed, deleted, or otherwise changed. They require an Admin review to determine whether they are legitimate temporary uploads, legacy files, or orphaned objects.

## 4. Important deletion-risk finding

Live RLS policy inspection shows:
- `pm_ugc_reports_delete_admin_technician` allows active Admin and Technician roles to delete parent report rows.
- Parent report child metadata is removed by FK cascades.
- Storage object DELETE policy `pm_ugc_storage_delete_admin_technician` is limited to active Admin/Technician and requires a path with two folder segments plus a matching report ID in the first folder segment.
- Once the parent report is deleted, the Storage policy's parent-report existence condition may no longer match. The physical object can therefore remain after metadata cascade, and the ordinary policy path may no longer authorize cleanup.

This is a data-retention and lifecycle risk, not proof that an existing project has already lost its photos. The two unreferenced objects found in the bucket need separate review before any cleanup.

**Recommendation:** do not delete parent UGC reports directly as a routine technician action. Before changing policy, confirm the intended business workflow (soft-delete/archive vs permanent delete) and design a coordinated Admin-controlled cleanup that preserves evidence until retention/backup requirements are satisfied. Do not run destructive cleanup based only on the aggregate mismatch.

## 5. Shared-team access model

Most PM UGC tables grant SELECT to active SIPOP accounts and write operations to active Admin/Technician roles, with some per-row creator/uploader checks. Several child-table UPDATE/DELETE policies authorize by role rather than report assignment. This appears to implement a shared-team model; it should not be silently changed to an assigned-technician-only model without user confirmation because the current UGC workflow has been used collaboratively.

## 6. Implications for PM OSP/Ritel

- Keep PM OSP/Ritel tables independent of `pm_schedule` and PM UGC.
- Do not reuse UGC evidence bucket/policies without a separate lifecycle and authorization review.
- Design report deletion/archive semantics before adding cascading foreign keys or file cleanup.
- Prefer a deliberate evidence lifecycle: retain report metadata, coordinate object deletion, and record who authorized permanent removal.
- Preserve existing UGC stages 1–4, evidence, and PDF behavior during PM OSP/Ritel development.

## 7. Recommended next checks

1. Admin review of the two unreferenced Storage objects using their metadata/path and project history; no automated deletion.
2. Confirm whether technicians should retain permanent-delete capability for UGC parent reports or whether reports should be archived/soft-deleted.
3. If permanent deletion remains required, define a server-side transactional/compensating workflow for metadata and Storage cleanup, with audit trail and recovery path.
4. Regression-test PM UGC stage 1–4, evidence upload/reload, PDF export, and PM ISP ticket guard separately.

## Safety boundary

No DDL/DML, file deletion, migration replay, schema reset, policy/grant change, or frontend change was performed.
