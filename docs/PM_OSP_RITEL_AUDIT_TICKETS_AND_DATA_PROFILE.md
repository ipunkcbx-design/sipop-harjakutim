# PM OSP/Ritel audit — ticket authorization and data profile addendum

**Branch:** `audit/pm-osp-ritel-schema-review`  
**Scope:** read-only metadata and aggregate checks. No rows, policies, migrations, or application code were changed.

## PM ISP ticket flow: preserve and isolate

The existing `pm_schedule` table is the PM ISP schedule/ticket system and is linked from `trx_form_bb.ticket_id`.

Verified columns include:
- Schedule identity and POP: `id uuid`, `kode_pop`, `nama_pop`, `building`, `area`.
- Planning: `tanggal_plan`, `minggu_plan`, `triwulan_plan`, `status`, `tanggal_realisasi`.
- Assignment: `pelaksana`, `pelaksana_email`, `no_wo`.
- Ticket lifecycle: `ticket_status`, `ticket_assigned_at`, `ticket_started_at`, `ticket_submitted_at`.

The inspected RLS policies use a designated admin email for schedule create/delete/admin update. Read access is limited to that admin or the assigned email. Assigned technicians can update their own ticket while in permitted ticket states; the policy permits transitions to IN_PROGRESS or SUBMITTED. This exact PM ISP authorization design should be reviewed and adapted deliberately for a separate PM Network schedule, not copied blindly.

Current aggregate snapshot:
- 4 PM schedule rows.
- 3 rows are DONE / SUBMITTED.
- 1 row is PLANNED / ASSIGNED with no assignee email.
- All 4 have a nonblank POP code.

The unassigned schedule is a data-quality observation only; this audit did not edit or assign it.

## Aggregate data profile snapshot

| Source | Rows | Blank key fields | Notes |
|---|---:|---:|---|
| FOC | 3 | 0 blank incident numbers; 0 missing POP codes/names | 3 distinct incident numbers |
| FOT | 3 | 0 blank incident numbers; 0 missing POP names | 3 distinct incident numbers |
| Temuan | 9 | 3 blank `id_tiket` values | `id_tiket` is not a safe universal incident key |

FOC/FOT data spans December 2026 in the inspected sample. Temuan dates span January–December 2026. These are small current-table samples, not proof of complete historical coverage.

## User access snapshot

The `sipop_user_access` aggregate returned 14 users: 14 active, comprising 2 Admin and 12 Technician accounts. No email addresses or names are reproduced here.

## Design and test consequences

1. New PM Network tickets need their own explicit assignment lifecycle and tests for: Admin create/assign/reassign; assigned technician read/update; unassigned technician denial; inactive-user denial; unauthorized submit denial; Admin review/close.
2. Avoid embedding a single hardcoded admin email in new policies. Reuse the active-user/role model only after checking the full current role convention and grants.
3. Do not use `trx_temuan.id_tiket` as the incident primary key. It is nullable and has blank values in the current sample. Keep source-qualified identifiers and validate links to the actual source record.
4. Do not alter existing `pm_schedule` policies or data as part of PM OSP/Ritel.
5. Before linking FOC/FOT records to network objects, profile code/name normalization and manually review candidate matches. The current sample size is too small to establish reliable automatic matching rules.

## Migration history checkpoint

The live migration history includes PM ISP/Form BB, FOC/FOT, PM UGC, and subsequent security/repair migrations through `20261219075657_create_pm_archive_reconciliation`. This confirms that the database has an active migration history; it does not establish that a new PM OSP/Ritel migration is ready. Do not apply DDL until the migration files, grants, RLS tests, staging, backup and rollback plan have been reviewed.

## Next steps

- Inspect relevant repository SQL migration files and frontend data-access code.
- Validate candidate mapping keys between FOC/FOT, `master_lokasi`, and the future network-object catalog.
- Prepare an Admin/Technician RLS matrix and automated negative/positive tests.
- Draft, but do not apply, additive SQL only after those checks.
