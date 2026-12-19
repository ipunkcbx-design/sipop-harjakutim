# SIPOP Migration Reconciliation — Read-only Findings

Date: 2026-12-19  
Repository: `ipunkcbx-design/sipop-harjakutim`  
Supabase project: `engyuzaleykweuymexso`  
Branch: `audit/pm-osp-ritel-schema-review`

## Scope and safety

This is a read-only reconciliation of the live Supabase migration ledger, the checked-in migration directory previously inventoried, and GitHub code/commit search. No SQL was executed against the schema, no data was changed, and no production policies, grants, buckets, application code, or migrations were modified.

The live ledger table is `supabase_migrations.schema_migrations`. Its columns include `version`, `name`, `statements`, `created_by`, `idempotency_key`, and `rollback`. The `statements` array provides the SQL recorded for each applied migration, making it possible to inspect actual ledger content even when the original repository file is missing.

## Reconciliation result

The live ledger contains 40 migrations from 2026-12-13 through 2026-12-19 in the inspected range. The repository's checked-in `supabase/migrations/` directory was previously found to contain only four SQL files. GitHub code search for `create_pm_ugc_tables_storage_and_rls` and `create_gangguan_foc_operational_storage`, plus commit searches for those migration topics, returned no matching source files/commits.

**Conclusion:** repository migration history is incomplete relative to the live database ledger. The ledger SQL is useful evidence of what was applied, but it is not a substitute for restoring the original version-controlled migration files and their provenance.

## Verified live-ledger details

### Gangguan FOT

- `20261213075513_create_gangguan_fot_isolated` creates the isolated FOT report and documentation tables, private bucket, and initial owner/admin-oriented policies.
- `20261214042628_fot_archive_rls_access` adds permissive SELECT policies for any active SIPOP user on both FOT reports and documentation metadata.
- `20261214065516_fot_technician_edit_admin_only_delete` replaces update/insert and storage read/delete policies, but does not remove the broad SELECT policies created by `20261214042628`.
- Because PostgreSQL permissive RLS policies are OR-combined, the effective FOT SELECT scope remains all active SIPOP users, not only report owners and admins. This confirms the earlier access-audit finding.
- The live ledger has two admin-delete-related migrations: `20261214045455_fot_archive_admin_delete` and `20261214053242_fot_archive_admin_delete_policy`. The checked-in file previously inventoried as `20261214_fot_archive_admin_delete_policy.sql` must not be assumed byte-for-byte identical to either live migration without a direct comparison.

### Gangguan FOC

- `20261214102906_create_gangguan_foc_operational_storage` creates the FOC report/documentation tables, private bucket, and initial policies.
- `20261214102918_allow_foc_upload_owner_cleanup` adds a storage-object DELETE policy for the uploader's own folder or an admin. Since storage policies are permissive, technician-owned object cleanup is allowed by this policy even though documentation metadata DELETE is Admin-only. This can leave orphaned metadata if object deletion is not coordinated with metadata cleanup.

### PM UGC

- `20261215040907_create_pm_ugc_tables_storage_and_rls` creates the initial UGC report, object, action, and evidence tables.
- `20261215041121_tighten_pm_ugc_table_grants` revokes table privileges from both `anon` and `authenticated`, then grants SELECT/INSERT/UPDATE to authenticated for the four initial tables. This grant change is an important part of the effective access model and must be retained in any reconstruction.
- Later ledger entries extend the UGC model with daily progress, survey data, four-stage tracking, service impacts, as-built/core mapping, completion evidence, incident impacts, and core-mapping detail fields.
- `20261219054904_secure_ugc_completion_evidence_and_ticket_guard` removes the broad staff DELETE policy on completion evidence and revokes direct EXECUTE on the ticket guard trigger function from PUBLIC/anon/authenticated, retaining service_role EXECUTE.

### Form BB migration references

- The live ledger includes `20261213064315_add_id_sync_to_trx_form_bb_20261213`, `20261213064833_add_unique_index_trx_form_bb_id_sync`, and `20261213065116_make_form_bb_id_sync_conflict_target`.
- A later live migration `20261217015004_form_bb_technician_submission_metadata` creates an index on `trx_form_bb(no_wo)`, but the ledger search did not identify a standalone migration adding `no_wo`.
- The checked-in `20261207_add_no_wo_to_pm_schedule.sql` concerns `pm_schedule.no_wo`, not necessarily `trx_form_bb.no_wo`. Do not conflate these columns or infer a missing migration's contents.

## Outstanding repository gaps

1. Recover the original SQL source for each live migration missing from the repository, ideally from the original authoring environment or deployment records.
2. Compare exact SQL and hashes for the four checked-in migration files against their corresponding live ledger statements. Name similarity alone is insufficient.
3. Determine how `pm_schedule.no_wo` was introduced, because no matching version was found in the inspected live ledger list.
4. Preserve migration ordering and dependencies when restoring history; do not generate replacement files from names alone.
5. Keep the migration reconstruction separate from any PM OSP/Ritel schema implementation.

## Next safe actions

- Continue read-only reconciliation of the checked-in four migration files against the live ledger where a corresponding version can be established.
- Inspect migration dependencies and live object definitions for PM UGC/FOC/FOT, then record any unresolved provenance.
- Do not run `db reset`, replay migrations, alter migration history, or apply reconstructed SQL to production.
- Any policy/grant remediation identified here should be handled as a separate approved security change with explicit regression tests.
