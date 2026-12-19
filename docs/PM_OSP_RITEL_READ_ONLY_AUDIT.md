# SIPOP PM OSP & PM Ritel — Read-only audit checkpoint

**Status:** discovery/audit only. No production schema, data, policy, or application code was changed.

## Scope and safety boundaries

- PM OSP and PM Ritel are separate inspection forms sharing a common network-object catalog, schedule/ticket layer, incident links, follow-ups, and dashboard.
- PM ISP, PM UGC, Google authentication, and approved mobile navigation remain out of scope for modification.
- Existing FOC/FOT/temuan records must remain in their source tables. Integration should be additive and must not duplicate or rewrite legacy records.
- The current PM ISP ticket table `pm_schedule` must not be repurposed for OSP/Ritel.

## Verified database observations

### `master_lokasi`
- Primary key: `id text`.
- Existing scope is constrained by `jenis_lokasi IN ('GH_GD', 'ZDT')`.
- Includes `kode_site`, `area_zona`, `nama_lokasi`, latitude/longitude, coordinate provenance/status, access and key fields.
- It is a facilities/location catalog, not yet a verified Backbone/Corporate/FAT/FDT/OLT network-object inventory. Do not directly reinterpret its rows as network objects.

### `trx_gangguan_foc`
- Primary key: `id uuid`; incident number `incident_no`; time `reported_at`.
- Has POP code/name, area, fault type/location, impact, troubleshooting, OPM/OTDR before/after measurements, repair action, link/service status, work status and creator.
- No foreign key to `master_lokasi` or a network-object master was found in the inspected constraints.

### `trx_gangguan_fot`
- Primary key: `id uuid`; incident number `incident_no`; time `reported_at`.
- Has POP, area, technician, device/hostname/IP/port, service identity, fault category, investigation, findings/cause, action, work status, verification and follow-up.
- No foreign key to `master_lokasi` or a network-object master was found in the inspected constraints.

### `trx_temuan`
- Primary key: `id bigint`.
- Has POP code/name, area, finding category/description, recommendation, follow-up status, open/close dates and before/after evidence fields.
- The inspected table constraints show no FK to FOC/FOT, PM schedule, or master location.
- Existing frontend logic combines this table with PM ISP Form BB findings. Preserve that behavior; do not repurpose this table as an OSP/Ritel report table.

### Identity and policy observations
- `sipop_user_access` contains email, display name, role and active flag; inspected FOC/FOT policies use this table for role/active-user checks.
- FOC SELECT is available to active Admin/Technician users. FOT has overlapping SELECT policies, including an active-user policy and an own-or-admin policy.
- FOC/FOT INSERT policies validate creator identity against JWT email and active-user access. UPDATE policies check active staff membership.
- `trx_temuan` currently has permissive authenticated policies with `USING (true)` / `WITH CHECK (true)` for read/insert/update. This is a security finding to review separately; do not change it as part of the PM OSP/Ritel build without a dedicated regression and authorization plan.
- `master_lokasi` has a read-all policy; its write path is not opened by the inspected schema file.

## Design implications

1. Keep a new `master_network_objects` catalog distinct from `master_lokasi`, or create a carefully validated mapping table between them. Do not force network topology into the existing GH_GD/ZDT type constraint.
2. Use a new `pm_network_schedule` rather than modifying `pm_schedule`, which is already tied to PM ISP ticket/report flow.
3. Prefer a common `pm_network_inspections` parent with typed detail tables `pm_osp_inspection_details` and `pm_ritel_inspection_details`. This gives follow-ups one stable FK while preserving distinct forms.
4. FOC/FOT IDs are UUID while `trx_temuan.id` is bigint. A cross-source incident link cannot safely assume one UUID FK type. Use a typed source key (source table + source ID text) or a normalized incident bridge with validation; do not alter legacy primary keys.
5. Before incident matching, profile real values and duplicate patterns for POP codes, object codes, service identity, and fault locations. Matching by display name alone is unsafe.
6. RLS for new tables must authorize active users and enforce Admin/assigned-technician scope. `TO authenticated` alone is not authorization. Verify SELECT/UPDATE interaction and INSERT/UPDATE WITH CHECK rules.
7. Add indexes only after query paths and FK relationships are confirmed; avoid broad policy/index rewrites during stabilization.

## Required next audit steps

- Inspect complete FOC/FOT and `trx_temuan` data profiles (nulls, duplicate incident numbers, POP-code consistency, dates, status distributions) without exposing personal/customer data in reports.
- Inspect existing `pm_schedule` policies and user-role conventions to design a separate but consistent authorization matrix.
- Inspect relevant table grants, RLS flags, policies and storage evidence patterns.
- Confirm repository migration history and frontend data access patterns before proposing DDL.
- Produce a draft schema, RLS matrix, test cases, backup/rollback plan and staging validation checklist.
- Only then request/perform a production migration, after staging and backup checks.

## Audit limitations

This checkpoint reflects inspected live metadata and policy definitions for the named tables, plus the checked-in `supabase/master_lokasi_schema.sql`. It is not a full security audit, full data-quality profile, complete repository audit, or proof that the proposed schema has been tested. Row counts shown by table-list metadata are estimates and should not be treated as exact business totals.
