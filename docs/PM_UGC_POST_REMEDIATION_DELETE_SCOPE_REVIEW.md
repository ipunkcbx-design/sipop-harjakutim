# PM UGC — Post-Remediation Authorization Scope Review

Date: 2026-12-19  
Status: Read-only follow-up after applying Admin-only DELETE on `trx_pm_ugc_reports`.

## 1. Confirmed parent-project remediation

The parent table `trx_pm_ugc_reports` now has one DELETE policy, `pm_ugc_reports_delete_admin_only`, requiring a matching active Admin row in `sipop_user_access`. The prior Admin/Technician parent DELETE policy has been removed.

This is limited to deleting the parent project row. It does not automatically make all child-table or Storage DELETE permissions Admin-only.

## 2. Other observed UGC DELETE policies

Read-only inspection found the following child-table policies that still authorize active Admin and Technician accounts:

| Table | Policy | Effective role condition |
|---|---|---|
| `trx_pm_ugc_asbuilt_items` | `trx_pm_ugc_asbuilt_items_delete_team` | Admin OR Technician |
| `trx_pm_ugc_core_mappings` | `trx_pm_ugc_core_mappings_delete_team` | Admin OR Technician |
| `trx_pm_ugc_objects` | `pm_ugc_objects_delete_admin_technician` | Admin OR Technician |
| `trx_pm_ugc_service_impacts` | `ugc_service_impacts_delete_admin_technician` | Admin OR Technician |
| `trx_pm_ugc_survey_items` | `pm_ugc_survey_items_delete_admin_technician` | Admin OR Technician |
| `trx_pm_ugc_actions` | `trx_pm_ugc_actions_delete_admin_only` | Admin only |
| `trx_pm_ugc_cables` | `trx_pm_ugc_cables_delete_admin_only` | Admin only |
| `trx_pm_ugc_completion_evidence` | `trx_pm_ugc_completion_evidence_delete_admin_only` | Admin only |
| `trx_pm_ugc_evidence` | `trx_pm_ugc_evidence_delete_admin_only` | Admin only |
| `trx_pm_ugc_progress` | `trx_pm_ugc_progress_delete_admin_only` | Admin only |
| `trx_pm_ugc_incident_impacts` | `ugc_incident_impacts_delete_admin` | Admin only |

The survey-routes table has a team policy with command `ALL` for active Admin/Technician, which includes DELETE.

## 3. Storage DELETE policy

The `storage.objects` policy `pm_ugc_storage_delete_admin_technician` still permits active Admin OR Technician to delete objects in bucket `pm-ugc-dokumentasi`, subject to the existing two-segment path and parent-project existence conditions.

This policy is separate from the relational metadata DELETE policies. A file object can be deleted without deleting its metadata row, and parent project deletion can cascade metadata while leaving physical objects behind if the Storage predicate no longer matches.

## 4. What was not changed

No child-table policies or Storage policies were changed in this follow-up. No rows or Storage objects were deleted. No additional migration was applied.

The user's prior approval covered Admin-only deletion of the PM UGC parent project. It did not explicitly authorize restricting deletion of every child record or evidence object.

## 5. Decision required before further security changes

Confirm the intended policy for Technician destructive actions:

- **Option A — Keep team-level detail correction:** Technician can delete selected detail records (objects, as-built, core mapping, service impacts, survey items, survey routes) when needed to correct their work; parent project deletion remains Admin-only. Storage deletion remains team-level.
- **Option B — Admin-only destructive actions:** Only Admin can delete any UGC project, child/detail record, evidence metadata, or Storage object. Technicians can still insert/update permitted work data but cannot delete it. This requires a coordinated policy change and UI review across all UGC tables and Storage.

Do not infer Option B from the approval to restrict parent-project deletion. Confirm with the user before changing these policies.

## 6. Separate project-level security advisor findings

The Supabase Security Advisor after the parent-policy migration still reports:
- Four RLS-enabled tables with no policies: `log_smart_pop`, `master_pop_backup_20261207`, `trx_form_bb_backup_pre_idsync_20261213`, `trx_form_bb_recovery_backup_20261213`.
- One authenticated-executable SECURITY DEFINER function: `public.get_sipop_active_team_directory()`.
- Leaked-password protection disabled.

These are pre-existing project-level findings and were not changed by the UGC parent DELETE migration. Review each separately; do not modify backup-table policies, function grants, or Auth settings as part of this UGC scope review.
