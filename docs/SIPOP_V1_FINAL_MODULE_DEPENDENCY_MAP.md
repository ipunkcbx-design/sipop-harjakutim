# SIPOP V1 — Final Module Dependency Map (Audit Baseline)

Date: 2026-12-19  
Repository: `ipunkcbx-design/sipop-harjakutim`  
Branch: `audit/pm-osp-ritel-schema-review`  
Supabase project: `engyuzaleykweuymexso`

## 1. Purpose and status

This document records the current architectural boundaries established by read-only repository and Supabase inspection. It is a dependency map and release-safety baseline, not an implementation specification or authorization to modify production.

Status labels:
- **LIVE** — observed in the current Supabase schema/policies or repository.
- **DESIGN ONLY** — proposed PM OSP/Ritel model; not deployed.
- **SHARED PLATFORM** — cross-module identity, storage, or navigation capability.
- **DO NOT REUSE** — an existing module's data flow is specific to that module.

## 2. High-level module map

```mermaid
flowchart TB
  AUTH[Google Login / Supabase Auth]
  ACCESS[sipop_user_access]
  APP[SIPOP Web UI]
  AUTH --> ACCESS
  ACCESS --> APP

  APP --> ISP[PM ISP Form BB]
  APP --> UGC[PM UGC stages 1–4]
  APP --> FOC[Gangguan FOC]
  APP --> FOT[Gangguan FOT]
  APP --> IMP[Improvement ISP]
  APP --> HARIAN[Report Harian]

  ISP --> PMS[pm_schedule]
  PMS --> BB[trx_form_bb]
  PMS --> HIST[pm_history_2026]

  UGC --> UGR[trx_pm_ugc_reports]
  UGR --> UGCHILD[UGC child tables]
  UGR --> UGS[pm-ugc-dokumentasi Storage]

  FOC --> FOCDB[trx_gangguan_foc]
  FOCDB --> FOCDOC[trx_gangguan_foc_dokumentasi]
  FOCDB --> FOCS[gangguan-foc-dokumentasi Storage]

  FOT --> FOTDB[trx_gangguan_fot]
  FOTDB --> FOTDOC[trx_gangguan_fot_dokumentasi]
  FOTDB --> FOTS[gangguan-fot-dokumentasi Storage]

  IMP --> IMPDB[trx_improvement_isp]
  IMPDB --> IMPS[improvement-isp-dokumentasi Storage]

  DESIGN[PM OSP / PM Ritel — DESIGN ONLY]
  APP -. future module .-> DESIGN
  DESIGN -. separate ticket .-> NETS[pm_network_schedule]
  DESIGN -. shared inspection parent .-> NETI[pm_network_inspections]
  NETI -. typed details .-> OSP[pm_osp_inspection_details]
  NETI -. typed details .-> RITEL[pm_ritel_inspection_details]
  NETI -. follow-up .-> FOLLOW[pm_network_followups]
  NETI -. incident links .-> LINKS[pm_network_incident_links]
  MASTER[master_network_objects — DESIGN ONLY] --> NETS
  MASTER --> NETI
```

Dashed PM OSP/Ritel components are proposed only. They do not currently exist as deployed tables and must not be presented as live functionality.

## 3. Module boundaries and ownership

| Module | Live core tables | Storage | Dependency boundary |
|---|---|---|---|
| PM ISP Form BB | `pm_schedule`, `trx_form_bb`, `pm_history_2026`, `trx_temuan` (existing finding integration) | `pm-isp-form-bb-dokumentasi` | Own ticket lifecycle and Form BB submission. Do not reuse for PM OSP/Ritel. |
| PM UGC | `trx_pm_ugc_reports` plus UGC child tables | `pm-ugc-dokumentasi` | Independent project workflow with stages 1–4, survey, cutover, as-built, evidence and PDF. |
| Gangguan FOC | `trx_gangguan_foc`, `trx_gangguan_foc_dokumentasi` | `gangguan-foc-dokumentasi` | Independent FOC incident report and evidence lifecycle. |
| Gangguan FOT | `trx_gangguan_fot`, `trx_gangguan_fot_dokumentasi` | `gangguan-fot-dokumentasi` | Independent FOT incident report and evidence lifecycle. |
| Improvement ISP | `trx_improvement_isp` | `improvement-isp-dokumentasi` | Independent improvement report. |
| Report Harian | `trx_report_harian` | Existing report fields/attachments as implemented | Daily operational reporting; do not merge with PM ticket data. |
| PM OSP | Proposed network tables | To be decided | Backbone FO and Corporate route/service inspection, recurring faults, physical condition, findings and follow-up. |
| PM Ritel | Proposed network tables | To be decided | User–FAT–FDT–OLT distribution path, attenuation/service quality, recurring customer faults and follow-up. |

### PM ISP vs PM UGC

- PM ISP ticket flow is anchored to `pm_schedule`; Form BB links through `trx_form_bb.ticket_id`.
- PM UGC is anchored to `trx_pm_ugc_reports` and its own project stages and child tables.
- The inspected PM UGC foreign keys do not point to `pm_schedule`; the only inspected trigger on `pm_schedule` is the PM ISP ticket-assignee guard.
- Keep the two workflows separate.

### FOC/FOT vs PM OSP/Ritel

FOC/FOT are incident-report modules. PM OSP/Ritel are planned preventive inspection modules. They may later be related through a controlled incident-link bridge, but must not take over FOC/FOT source records or duplicate incident entry by default.

## 4. Shared platform dependencies

### Authentication and authorization

- Google login/Supabase Auth establishes the authenticated identity.
- `sipop_user_access` is the active-user and role registry used by RLS.
- Role and email values supplied by the browser must never be treated as authorization authority.
- Existing modules have different RLS rules; do not copy one module's policies wholesale into another.
- Keep NOC permissions explicit; do not grant access by assumption.

### Master data

- `master_pop` is an existing POP reference catalog.
- `master_lokasi` is a facilities/location catalog with a constrained `jenis_lokasi` domain (GH_GD, ZDT), not a verified Backbone/Corporate/FAT/FDT/OLT object inventory.
- Neither should be silently repurposed as the proposed PM OSP/Ritel network-object hierarchy.
- Proposed `master_network_objects` must be separately validated, including code namespace, object types, parent relationships, coordinates and Corporate service representation.

### Evidence and storage

- Each module has its own bucket and path/policy model.
- PM UGC's bucket is private, limited to 10 MiB and JPEG/PNG/WebP.
- Storage object deletion and relational metadata deletion are separate operations. FK cascade removes database metadata, not Storage files.
- A module must define upload, read, replace, delete, retention, and recovery behavior before implementation.
- Never reuse a bucket merely because its MIME types look compatible.

## 5. PM OSP/Ritel proposed dependency graph

**DESIGN ONLY — not deployed**

1. `master_network_objects`: authoritative inventory for Backbone routes, Corporate services, closures/joints, OLT, FDT, FAT and customer endpoints.
2. `pm_network_schedule`: separate ticket and assignment lifecycle, independent of `pm_schedule`.
3. `pm_network_inspections`: common parent record, one per completed schedule/inspection.
4. `pm_osp_inspection_details`: OSP-specific physical route/cable/closure/joint/vulnerable-point observations.
5. `pm_ritel_inspection_details`: Ritel-specific distribution path, FAT/FDT/OLT port and attenuation/service-quality measurements.
6. `pm_network_followups`: corrective/preventive action, owner, due date and completion status.
7. `pm_network_incident_links`: controlled links to FOC/FOT/temuan source records. Use source table plus text source ID because source primary-key types differ (FOC/FOT UUID, temuan bigint); validate only an allow-listed source set.

PM OSP and PM Ritel use separate forms and typed detail tables, with a shared parent, shared network object inventory, and shared dashboard aggregates. Their operational scopes remain distinct:
- OSP: Backbone FO and Corporate.
- Ritel: User–FAT–FDT–OLT.
- Both: recurring faults and history analysis.

## 6. Dependency and change-impact rules

| Proposed change | Modules potentially affected | Required guard |
|---|---|---|
| Change `sipop_user_access` or Google login | All modules | Auth regression for Admin, Technician and inactive account; verify existing role mapping. |
| Change `pm_schedule` or ticket guard | PM ISP Form BB | Test assignment, technician start/submit, Admin updates and ticket submission trigger. Do not route UGC/OSP/Ritel through it. |
| Change PM UGC parent/child FKs | PM UGC stages 1–4, PDF, evidence | Verify cascade behavior, evidence recovery and Storage lifecycle before release. |
| Change UGC Storage policy/bucket | PM UGC upload, reload, PDF/evidence display | Test real upload/read/delete using Admin and Technician; preserve existing evidence. |
| Change FOC/FOT policies or tables | Incident entry, archive, PDF and photos | Test both report rows and file objects; avoid broad policy overlap. |
| Change `trx_temuan` | Existing PM ISP findings and any future incident bridge | Preserve existing frontend behavior; normalize status only in read aggregation unless approved. |
| Add PM OSP/Ritel | New module only, plus shared auth/navigation/dashboard | New independent tables, RLS, bucket plan and tests; no alterations to PM ISP/UGC/FOC/FOT by default. |

## 7. V1 protected regression areas

The following are protected and must be regression-tested after any shared-platform or database change:
- Google login/authentication.
- Approved mobile menu and responsive navigation.
- PM UGC stages 1–4, project selection, save/reload and stage progression.
- PM UGC photo/evidence persistence and finalized PDF export.
- PM ISP Form BB and ticket assignment/submission.
- Existing FOC/FOT report entry, archive, documentation and PDF workflows.
- Existing report history and manually maintained PDF links.

No new PM OSP/Ritel implementation should begin until V1 stabilization gates are met and the outstanding business decisions in the PM OSP/Ritel data-model document are resolved.

## 8. Known risks carried forward

1. Migration source history in GitHub is incomplete relative to the live migration ledger.
2. `pm_history_2026` has overlapping UPDATE policies and a public SELECT policy; separate security review required.
3. FOT has overlapping permissive SELECT policies that effectively grant all active SIPOP users access.
4. FOC Storage has an own-folder deletion policy that may leave documentation metadata behind.
5. PM UGC allows active Technicians to delete parent reports; FK cascades can remove metadata while Storage objects remain.
6. Two PM UGC Storage objects had no matching rows in the two inspected evidence metadata tables at audit time. Admin review is required; no deletion is authorized.
7. Some UGC table policies authorize by active role rather than report assignment, reflecting a shared-team model. Confirm intended workflow before tightening.
8. `master_lokasi` and `master_pop` are not yet proven to be a complete network object inventory for OSP/Ritel.

## 9. Release and implementation gates

- [ ] Repository migration history reconciled; missing source files restored from verified provenance, not reconstructed from names.
- [ ] V1 regression suite passes on protected modules.
- [ ] Backup and rollback procedure verified.
- [ ] PM UGC orphaned Storage objects reviewed by Admin; no automatic deletion.
- [ ] PM UGC report deletion/archive workflow confirmed.
- [ ] PM OSP/Ritel object taxonomy and code convention approved.
- [ ] PM OSP/Ritel form checklists and required measurements approved.
- [ ] PM OSP/Ritel evidence bucket, retention, access and deletion lifecycle approved.
- [ ] New RLS role matrix and automated authorization tests approved.
- [ ] PM OSP/Ritel staged implementation tested without touching PM ISP/UGC/FOC/FOT.

## 10. Final boundary

This map documents observed live dependencies and a proposed future PM OSP/Ritel architecture. It does not authorize SQL execution, production schema changes, RLS/grant changes, file cleanup, migration replay, frontend modifications, or deployment.
