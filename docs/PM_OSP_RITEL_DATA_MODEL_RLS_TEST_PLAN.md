# PM OSP & PM Ritel — Proposed Data Model, Access Matrix, and Test Plan

Status: **Design proposal only — not approved for production deployment**  
Scope: PM OSP (Backbone FO and Corporate) and PM Ritel (User–FAT–FDT–OLT).  
Compatibility rule: PM ISP Form BB, `pm_schedule`, `trx_form_bb`, existing FOC/FOT reports, and PM UGC must remain unchanged.

## 1. Confirmed design boundaries

- PM OSP and PM Ritel use separate technician forms and typed detail tables.
- They share a schedule/ticket layer, inspection parent, follow-up layer, incident-link layer, and dashboard aggregation.
- Both modules must capture recurring faults. Their distinction is the inspected network segment, not whether recurrence is handled.
- PM OSP scope: Backbone FO routes and Corporate services, including cable/closure/joint/route condition, vulnerable points, recurrent faults, findings, causes, recommendations, and follow-up.
- PM Ritel scope: customer distribution paths and User–FAT–FDT–OLT chain, including attenuation/optical quality, recurrent customer faults, fault point, findings, and follow-up.
- `master_lokasi` is a facilities/location catalog with `jenis_lokasi` constrained to `GH_GD` and `ZDT`; it is not a verified network-object catalog. Do not widen its constraint or repurpose its rows.
- `master_pop` has POP identity fields, but no confirmed complete hierarchy for Backbone/Corporate/FAT/FDT/customer endpoints.
- Existing FOC/FOT reports and `trx_temuan` have no direct FK to a common network-object master. Keep historical rows intact and link them through a bridge table.
- Existing source identifiers are heterogeneous: FOC/FOT use UUIDs; `trx_temuan.id` is bigint. Store source IDs as text in the polymorphic link bridge and validate source table names in application/service logic or a controlled database function.
- Existing FOC/FOT security policies have separate audit findings; this proposal must not alter those policies.

## 2. Proposed logical schema

### 2.1 `master_network_objects`

Purpose: canonical inventory of inspectable network objects. This is a new domain catalog, not a replacement for `master_pop` or `master_lokasi`.

Suggested columns:
- `id uuid primary key default gen_random_uuid()`
- `object_code text not null` — unique within the agreed code namespace
- `object_name text not null`
- `object_type text not null` — controlled values to be agreed: `BACKBONE_ROUTE`, `CORPORATE_SERVICE`, `CLOSURE`, `JOINT`, `OLT`, `FDT`, `FAT`, `CUSTOMER_ENDPOINT`
- `pm_domain text not null` — `OSP` or `RITEL`
- `parent_object_id uuid null references master_network_objects(id)`
- `pop_code text null` — optional reference to master POP identity; add FK only after verifying master_pop key and data quality
- `area text null`
- `latitude double precision null`, `longitude double precision null`
- `location_text text null`
- `is_active boolean not null default true`
- `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

Constraints to add only after data normalization:
- unique normalized `object_code`
- latitude in [-90, 90], longitude in [-180, 180]
- prevent parent cycles; enforce through controlled service/trigger if hierarchical editing is allowed
- object type must be compatible with PM domain

Do not assume every Corporate service maps to one physical node. A service/route may need multiple related network objects.

### 2.2 `pm_network_schedule`

Purpose: independent schedule/ticket table; do not reuse `pm_schedule`.

Suggested columns:
- `id uuid primary key default gen_random_uuid()`
- `pm_domain text not null check (pm_domain in ('OSP','RITEL'))`
- `object_id uuid not null references master_network_objects(id)`
- `work_order_no text null`
- `planned_date date not null`
- `assigned_technician_email text not null`
- `assigned_by_email text not null`
- `ticket_status text not null` — `DRAFT`, `ASSIGNED`, `IN_PROGRESS`, `SUBMITTED`, `REVIEW`, `CLOSED`, `CANCELLED`
- `assigned_at timestamptz null`, `started_at timestamptz null`, `submitted_at timestamptz null`, `closed_at timestamptz null`
- `admin_note text null`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

Recommended indexes:
- (`assigned_technician_email`, `ticket_status`, `planned_date`)
- (`pm_domain`, `planned_date`)
- (`object_id`, `planned_date desc`)
- partial unique/index strategy for active duplicate tickets to be agreed; do not prevent legitimate repeat inspections.

### 2.3 `pm_network_inspections`

Purpose: shared parent record, one submitted inspection per schedule ticket unless revisions are modeled explicitly.

Suggested columns:
- `id uuid primary key default gen_random_uuid()`
- `schedule_id uuid not null unique references pm_network_schedule(id)`
- `object_id uuid not null references master_network_objects(id)`
- `pm_domain text not null check (pm_domain in ('OSP','RITEL'))`
- `performed_at timestamptz not null`
- `technician_email text not null`
- `summary text null`
- `findings text null`
- `root_cause text null`
- `recommendation text null`
- `recurrence_detected boolean not null default false`
- `submitted_at timestamptz null`
- `review_status text not null default 'SUBMITTED' check (review_status in ('SUBMITTED','NEEDS_REVISION','APPROVED'))`
- `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

Keep the immutable submitter and schedule relationship. If multiple revision attempts must be retained, add a separate inspection revision/history table rather than overwriting submitted evidence.

### 2.4 Typed detail tables

`pm_osp_inspection_details`:
- `inspection_id uuid primary key references pm_network_inspections(id) on delete cascade`
- `cable_condition text`, `closure_joint_condition text`, `route_condition text`
- `vulnerable_points jsonb not null default '[]'::jsonb`
- `backbone_fault_history_summary text`
- `corporate_fault_history_summary text`
- `measurement_notes text`
- `before_evidence jsonb not null default '[]'::jsonb`
- `after_evidence jsonb not null default '[]'::jsonb`

`pm_ritel_inspection_details`:
- `inspection_id uuid primary key references pm_network_inspections(id) on delete cascade`
- `distribution_path_summary text`
- `fat_condition text`, `fdt_condition text`, `olt_port_condition text`
- `attenuation_measurements jsonb not null default '[]'::jsonb`
- `service_quality_notes text`
- `recurring_customer_fault_summary text`
- `before_evidence jsonb not null default '[]'::jsonb`
- `after_evidence jsonb not null default '[]'::jsonb`

JSON structures need explicit schema/version validation in the application and size/type limits. If measurement fields become query-critical, normalize them into child measurement rows instead of relying on JSON.

### 2.5 `pm_network_followups`

Suggested columns:
- `id uuid primary key default gen_random_uuid()`
- `inspection_id uuid not null references pm_network_inspections(id)`
- `object_id uuid not null references master_network_objects(id)`
- `action_description text not null`
- `assigned_to_email text null`
- `due_date date null`
- `status text not null check (status in ('OPEN','IN_PROGRESS','DONE','CANCELLED'))`
- `completion_note text null`
- `completed_at timestamptz null`
- `created_by_email text not null`
- `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`

Admin owns follow-up assignment and closure. Technician may submit progress/evidence only when assigned and authorized.

### 2.6 `pm_network_incident_links`

Purpose: connect legacy incidents/findings to canonical network objects without rewriting legacy tables.

Suggested columns:
- `id uuid primary key default gen_random_uuid()`
- `object_id uuid not null references master_network_objects(id)`
- `source_table text not null check (source_table in ('trx_gangguan_foc','trx_gangguan_fot','trx_temuan'))`
- `source_record_id text not null`
- `link_reason text null`
- `linked_by_email text not null`
- `linked_at timestamptz not null default now()`
- unique (`object_id`, `source_table`, `source_record_id`)

A polymorphic source ID cannot have a conventional FK to all three source tables. Add a controlled validation routine that checks the selected table and identifier type before inserting. Do not permit arbitrary table names. Keep original FOC/FOT/temuan records untouched.

## 3. RLS and authorization model (design target)

Use `authenticated` as the database role and verify the user's email against `sipop_user_access` with `is_active = true`. Never trust a client-supplied role or technician email as authorization.

- Admin: read/write schedules, assign/reassign tickets, manage object catalog, review inspections, create/close follow-ups, and manage incident links.
- Technician: read only their assigned tickets; update only allowed ticket lifecycle fields; create and edit their own draft inspection for their assigned ticket; submit once; add progress/evidence to follow-ups assigned to them.
- Technician cannot assign tickets, change another technician's assignment, approve/close an inspection, delete submitted records, or change the PM domain/object/schedule relationship.
- NOC/other roles: no PM Network access unless explicitly approved in a later role matrix.
- SELECT policies must accompany UPDATE policies. UPDATE policies need both `USING` and `WITH CHECK`.
- Keep each new table's RLS enabled and define explicit policies. Do not add broad `USING (true)` policies.
- Use separate, narrowly scoped policies for SELECT, INSERT, UPDATE, DELETE. Default deny.
- Any SECURITY DEFINER helper must have fixed `search_path`, minimal grants, and explicit authorization checks. Prefer invoker-security patterns when practical.
- Do not copy the hard-coded Admin email pattern from legacy `pm_schedule`; use the active user access registry consistently, after confirming uniqueness/case-normalization constraints.

## 4. Ticket state machine

Allowed transitions:
- Admin: `DRAFT -> ASSIGNED`; `ASSIGNED -> CANCELLED`; `SUBMITTED -> REVIEW`; `REVIEW -> NEEDS_REVISION | APPROVED`; `APPROVED -> CLOSED`.
- Assigned technician: `ASSIGNED -> IN_PROGRESS`; `IN_PROGRESS -> SUBMITTED`; `NEEDS_REVISION -> IN_PROGRESS` (revision resubmission).
- No direct technician transition to `CLOSED`, `CANCELLED`, or `APPROVED`.
- Record timestamps on transitions in a server-side trigger or trusted transaction.
- Prevent changing the assignee or object once a technician starts work; Admin may cancel and recreate or use a controlled reassignment flow with an audit record.
- Ensure only one active inspection draft/submission is associated with a schedule. Revision history should be preserved.

## 5. Dashboard contract

Shared dashboard aggregates from the new PM Network tables only:
- Total planned PM by domain and period.
- Assigned/in-progress count.
- Submitted awaiting review.
- Closed count.
- Recurring-fault count, based on approved inspection recurrence flag and linked incident history.
- Open follow-up count and overdue count.
- Drill-down by object, POP/area, and period.

Do not combine these counts with PM ISP `pm_schedule` or `trx_form_bb` unless a later explicit cross-module reporting requirement is approved. Do not infer recurrence solely from matching POP names; require object links or a reviewed match.

## 6. Test plan before any migration

### Authorization tests
1. Anonymous user cannot read or write any PM Network table.
2. Inactive SIPOP user is denied.
3. Active Admin can create, assign, review, approve, close, and manage follow-ups.
4. Technician A cannot read Technician B's unassigned tickets.
5. Technician A cannot update Technician B's ticket or inspection.
6. Technician cannot change `assigned_technician_email`, `pm_domain`, `object_id`, `schedule_id`, submitter identity, or review status.
7. Technician cannot delete a submitted inspection or another user's evidence.
8. A user with a non-approved role (e.g. NOC) is denied by default.

### Integrity tests
9. OSP ticket cannot reference a Ritel-only object and vice versa.
10. One schedule cannot create duplicate inspection parents.
11. Invalid ticket state transitions are rejected.
12. Submission timestamps and submitter identity are server-validated.
13. Incident link rejects unknown source table, missing source row, and invalid source ID.
14. Duplicate incident-object link is rejected.
15. Object hierarchy rejects cycles.
16. Coordinates and object codes obey agreed validation.
17. Deleting an object with inspection/history is restricted; no cascading loss of operational history.
18. Follow-up closure requires completion note/evidence according to the final business rule.

### Regression tests
19. PM ISP `pm_schedule` and `trx_form_bb` workflows remain unchanged.
20. PM UGC stages 1–4 and its PDF export remain unchanged.
21. FOC/FOT report entry, documentation upload, PDF/archive, and read behavior remain unchanged.
22. Existing `trx_temuan` combined PM ISP view remains unchanged.
23. Google login and mobile menu remain unchanged.
24. Dashboard initial load has no new blocking query or unbounded background reconciliation.

## 7. Migration and release gates

No SQL in this document is approved for execution. Before implementation:
1. Reconcile checked-in migration history with the live Supabase migration ledger; retrieve original SQL from authoritative Git history/backup or explicitly establish a reviewed baseline. Never reconstruct migration contents from names.
2. Verify exact primary keys, unique constraints, role uniqueness, email normalization, grants, RLS, triggers, storage requirements, and indexes.
3. Build a full schema diff and a rollback/data-retention plan.
4. Obtain explicit approval for any staging branch cost or alternative staging environment.
5. Implement only additive PM Network tables in a separate migration; no edits to PM ISP/UGC/FOC/FOT/temuan policies or schema.
6. Run authorization, integrity, and regression tests in staging with representative synthetic accounts and data.
7. Review Supabase Security and Performance Advisors.
8. Deploy only after explicit approval, backup verification, and a controlled rollback window.

## 8. Outstanding business decisions

- Final object-code conventions and whether Corporate service is represented as a logical service object, route, or both.
- Required relationship cardinality for Backbone route → closure/joint → POP and OLT → FDT → FAT → customer endpoint.
- Exact PM checklist options and mandatory measurements for each domain.
- Whether evidence is stored in one new private bucket or separated by domain; define path ownership and retention.
- Who may perform follow-up work and whether a second technician can collaborate on one ticket.
- Whether Admin review is mandatory before ticket closure.
- Rules for repeat PM on the same object within a period and for urgent unscheduled inspections.

**Current outcome:** logical design and test plan documented; no production schema, policy, storage, data, frontend, or migration changes performed.
