# PM OSP/Ritel audit — repository and frontend checkpoint

**Scope:** read-only review of the checked-in SQL files and FOC/FOT form source on `main`. No application code or database was changed.

## 1. Important migration-source gap

The checked-in `supabase/migrations/` directory currently exposes only four SQL files:
- `20261207_add_no_wo_to_pm_schedule.sql`
- `20261207_allow_admin_update_pm_history_pdf_link.sql`
- `20261214_fot_archive_admin_delete_policy.sql`
- `20261219_secure_ugc_completion_evidence_and_ticket_guard.sql`

The live Supabase migration history inspected separately contains many more migrations, including creation of FOC/FOT tables and storage, PM UGC tables and stages, Form BB safeguards, and subsequent access-control changes through `20261219075657_create_pm_archive_reconciliation`.

**Finding:** checked-in migration files do not currently provide a complete, auditable reconstruction of the live database migration history. This is a schema-governance and recovery gap. Before adding PM OSP/Ritel DDL, reconcile the repository migration directory with the actual live migration history and verify each file's content/hash. Do not synthesize missing migrations from names alone and do not run a schema reset.

## 2. Existing master location catalog is not a network-object catalog

The checked-in `supabase/master_lokasi_schema.sql` defines `master_lokasi` for GH/GD and ZDT locations only; `jenis_lokasi` is constrained to `GH_GD` and `ZDT`. It is intentionally SELECT-only for anon/authenticated. This catalog must not be expanded or repurposed as Backbone, Corporate, FAT, FDT, OLT or customer-route inventory. Create a distinct network-object catalog in a future additive design.

## 3. Frontend form observations

### FOT
The checked-in `gangguan-fot.html`:
- Authenticates with Supabase Google session and verifies active `sipop_user_access` role Admin/Technician.
- Reads `master_pop` and uses a fixed in-page implementer list for technician names; that list is not the same thing as account authorization.
- Writes report data to `trx_gangguan_fot` and photo metadata to `trx_gangguan_fot_dokumentasi`; uploads files to a dedicated FOT bucket.
- Supports editing an existing report by updating the report row and appending new documentation metadata.
- Has IndexedDB draft storage and photo upload retries.

### FOC
The checked-in `gangguan-foc-preview.html` contains the FOC form implementation:
- Reads/writes the FOC report and documentation tables and uses a dedicated FOC bucket.
- Has local draft/photo recovery and report edit flow.
- Uploads photo objects before inserting/updating the report row, then inserts documentation metadata.

### Implications
1. PM OSP/Ritel must not reuse FOC/FOT incident tables as inspection-result tables. They are operational incident-report modules with their own form and attachment lifecycle.
2. Shared network-object linking should be an additional relationship layer, preserving existing FOC/FOT records and their current PDF/documentation behavior.
3. New PM forms should have explicit photo lifecycle semantics: draft persistence, upload retry, metadata transaction/compensation, edit behavior, deletion authorization, and orphan-file cleanup. A successful report save with failed photo metadata must be handled as a recoverable partial state.
4. Technician display names in FOC/FOT forms are not proof of authenticated identity. New ticket assignment and submit authorization must use verified user identity and server-side role/assignment policies, not a client-side name list.
5. Existing FOC/FOT module-specific storage buckets, tables, and policies should remain isolated.

## 4. Recommended next audit gate

Before any PM OSP/Ritel implementation:
- Reconcile live migrations and repository SQL history.
- Inspect complete FOC/FOT table grants, RLS policies, and storage object policies against the frontend's actual operations.
- Identify exact candidate matching keys from incidents to network objects; require human review for ambiguous or non-unique mappings.
- Finalize a PM Network role/action matrix and test matrix.
- Prepare additive DDL and rollback script only after source-of-truth migration history is restored and staging is approved.

**No production schema, data, policy, login, PM ISP, or PM UGC behavior was modified by this review.**
