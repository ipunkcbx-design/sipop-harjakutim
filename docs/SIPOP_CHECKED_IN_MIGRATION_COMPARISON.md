# SIPOP Checked-in Migration Comparison — Read-only

Date: 2026-12-19  
Repository: ipunkcbx-design/sipop-harjakutim  
Branch: audit/pm-osp-ritel-schema-review  
Supabase project: engyuzaleykweuymexso

## Scope

Compared the four checked-in files under `supabase/migrations/` with the live `supabase_migrations.schema_migrations` ledger and inspected selected live columns/policies/function privileges. Read-only only; no schema, data, grant, policy, application, or migration changes were made.

## Results by file

### 1. `20261207_add_no_wo_to_pm_schedule.sql`

Repository SHA: `6d4fb4b960d641eda3d87cd8f6e3d11df640e015`

- Adds `pm_schedule.no_wo`, creates `idx_pm_schedule_no_wo`, and adds a column comment.
- No live ledger row with a corresponding 7 December version/name was found in the inspected 40-row migration history.
- The live database does contain `public.pm_schedule.no_wo text`.
- Therefore the live column exists, but its deployment provenance is unresolved by the current migration ledger. Do not assume this file was applied through the recorded migration system; it may have been applied manually or recorded elsewhere.

### 2. `20261207_allow_admin_update_pm_history_pdf_link.sql`

Repository SHA: `0d2e939fe64afbedf7ce8e808cfddd1688cfe6f2`

- The checked-in file drops/recreates `pm_history_2026_admin_update_pdf_link` with a hard-coded email identity check.
- No corresponding 7 December migration row was found in the inspected live ledger.
- The live database has a policy named `pm_history_2026_admin_update_pdf_link`, but its current predicate checks active Admin membership in `sipop_user_access`, not the hard-coded email in the checked-in file.
- A separate legacy policy `sipop_admin_update_pm_pdf` also exists and checks the designated email.
- Consequently, the checked-in file is not an exact representation of the current live policy state. The two permissive UPDATE policies are OR-combined, so the effective permission includes both the active-admin check and the legacy designated-email check.
- The live table also has `pm_history_2026_read_public` for SELECT to `anon, authenticated`; this is a separate access concern and is not modified here.

### 3. `20261214_fot_archive_admin_delete_policy.sql`

Repository SHA: `54e52e07d8487714ae138baee5d26df242a2b429`

- Exact SQL content matches the live ledger entry `20261214053242_fot_archive_admin_delete_policy`.
- It grants authenticated DELETE table privileges and creates Admin-only report and documentation metadata DELETE policies.
- The live catalog contains duplicate Admin DELETE policies on both FOT report and documentation tables (the earlier `fot_reports_delete_admin` / `fot_docs_delete_admin` and the later `fot_report_delete_admin` / `fot_document_delete_admin`). These are permissive and OR-combined; in this case both predicates are Admin-only, so duplication is redundant rather than a technician privilege expansion.

### 4. `20261219_secure_ugc_completion_evidence_and_ticket_guard.sql`

Repository SHA: `306ffd87f2329c0b85426b0e709d938a7fbf166e`

- Exact SQL content matches the live ledger entry `20261219054904_secure_ugc_completion_evidence_and_ticket_guard`.
- Live state confirms the broad UGC completion-evidence staff DELETE policy is absent; the remaining DELETE policy is Admin-only.
- Live function privileges confirm `guard_pm_ticket_assignee_update()` cannot be executed directly by `anon` or `authenticated`, while `service_role` can execute it.

## Consolidated findings

1. Two of the four checked-in files are directly matched to live ledger SQL: the FOT Admin-delete policy migration and the UGC evidence/ticket-guard security migration.
2. The two 7 December files are not represented by a matching row in the inspected live ledger. Their current/live state differs or has unresolved provenance.
3. The live `pm_schedule.no_wo` column exists, but its exact migration provenance remains unknown.
4. `pm_history_2026` currently has two UPDATE policies with different identity rules. Because permissive policies are OR-combined, the effective access is broader than either single policy considered alone.
5. FOT has redundant Admin-only DELETE policies, but both are Admin-gated. This is a cleanup candidate only after separate review; no action was taken.
6. The latest UGC security migration is reflected in live function privileges and evidence deletion policy state.

## Recommended next read-only checks

- Inspect the exact origin of `pm_schedule.no_wo` using Git history and deployment records if available.
- Inspect all policies and grants for `pm_history_2026` before proposing a consolidated policy; verify intended manual PDF-link workflow and authorized Admin roles first.
- Continue object/dependency checks for PM UGC and evidence storage, especially foreign keys, bucket policy predicates, and the live triggers attached to PM schedule.
- Keep any cleanup of duplicate FOT policies or `pm_history_2026` access rules in a separate, explicitly approved security change.

## Safety boundary

No migration replay, schema reset, SQL DDL/DML, policy/grant mutation, or frontend change was performed. This document records observations only.
