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

## 5. User decision — preserve technician work correction

On 2026-12-19, the user clarified that technicians are the people performing field work and must retain the ability to edit/correct their work data. Therefore:

- Keep the parent-project DELETE restriction: only active Admin may delete a row from `trx_pm_ugc_reports`.
- Do not impose a blanket Admin-only rule on all UGC detail tables or Storage objects.
- Preserve the existing Technician INSERT/UPDATE permissions needed for assigned field work.
- Existing child-table DELETE policies are mixed: some already permit Admin/Technician, while others are Admin-only. Do not broaden or tighten them automatically; review each against the correction workflow before changing it.
- Keep the existing team-level Storage deletion policy unchanged for now; confirm that it matches the photo correction workflow during regression testing.

This decision authorizes preserving technician editing/correction capability. It does not authorize deleting parent projects, nor does it authorize a blanket new DELETE grant on every child table.

## 6. Separate project-level security advisor findings

The Supabase Security Advisor after the parent-policy migration still reports:
- Four RLS-enabled tables with no policies: `log_smart_pop`, `master_pop_backup_20261207`, `trx_form_bb_backup_pre_idsync_20261213`, `trx_form_bb_recovery_backup_20261213`.
- One authenticated-executable SECURITY DEFINER function: `public.get_sipop_active_team_directory()`.
- Leaked-password protection disabled.

These are pre-existing project-level findings and were not changed by the UGC parent DELETE migration. Review each separately; do not modify backup-table policies, function grants, or Auth settings as part of this UGC scope review.
