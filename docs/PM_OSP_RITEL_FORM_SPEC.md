# PM OSP & PM Ritel — form specification (implementation checkpoint)

**Branch:** `feature/pm-osp-ritel-dual-module`  
**Status:** design specification only; no production schema, storage, or live data writes.

## 1. Scope boundary

### PM OSP — Backbone FO & Corporate
Inspect the physical Backbone FO network and Corporate service paths:
- Backbone route, cable spans, closures/joints, handholes/manholes and vulnerable points.
- Corporate service endpoint and route/service equipment where applicable.
- Recurring Backbone faults and recurring Corporate service faults.
- Findings, probable/root cause, risk, recommendation, corrective follow-up and before/after evidence.

Do not put OLT–UPE–CPE infrastructure checks here; that remains outside this PM OSP definition.

### PM Ritel — customer distribution
Inspect the customer access/distribution path:
- Customer/service identity and service ID.
- OLT and port, FDT, FAT, distribution cable and customer endpoint.
- Optical power/attenuation readings with measurement point, direction, unit and instrument/context.
- Service quality, recurring customer faults, findings and corrective follow-up.
- Before/after evidence.

Both modules support recurring-fault history. The domain differs by inspected network segment.

## 2. Shared work lifecycle

1. Admin creates a PM ticket, selects domain and object/path, sets planned date/priority and assigns one or more technicians.
2. Assigned technician sees only their tickets, starts work, saves a recoverable draft, records checklist/readings and uploads evidence.
3. Technician submits the inspection. Submitted data is not silently overwritten; revision requests retain an audit trail.
4. Admin reviews, requests revision or approves the inspection.
5. Admin creates/assigns follow-up actions with owner and due date. Assigned technician records progress/evidence.
6. Admin closes the follow-up after completion review.

Proposed state sequence:
- Ticket: `DRAFT → ASSIGNED → IN_PROGRESS → SUBMITTED → REVIEW → APPROVED → CLOSED`
- Review branch: `REVIEW → NEEDS_REVISION → IN_PROGRESS → SUBMITTED`
- Admin-only cancellation/reassignment must be audited. Technician cannot approve, close or cancel a ticket.

## 3. Shared inspection identity fields

- PM domain (OSP / RITEL), ticket number, planned date and actual inspection date.
- Network object/path reference and area/POP context where relevant.
- Assigned technician identity sourced from authenticated session, not free-text identity.
- Team members, start/end time, weather/access condition if operationally relevant.
- Inspection status, finding summary, risk/impact, probable cause, recommendation.
- Before/after evidence list with caption, capture time, uploader and storage path.
- Submitter and timestamps maintained by trusted backend logic.

## 4. PM OSP checklist fields

### A. Route and cable
- Route/span identifier and from–to endpoints.
- Cable type, manufacturer, year, fiber/core capacity and construction (when known).
- Physical condition: good / warning / damaged / unknown.
- Slack/loop, pole/duct/route support, crossing and protection condition.
- Exposure to excavation, construction, traffic, flooding, heat or unauthorized access.
- GPS/coordinates and location description for each finding.

### B. Closure / joint / access point
- Object type and code (closure, joint, JB, MH/handhole or other agreed type).
- Enclosure/cover/lock, sealing, water ingress, cleanliness and accessibility.
- Cable entry, bend radius, strain relief and labeling condition.
- Core/joint documentation availability and discrepancy notes.

### C. Backbone and Corporate recurrence
- Related incident reference(s), incident date and affected span/service.
- Repeat count/time window only when backed by linked incident records.
- Outage/degradation symptom, impact, suspected fault point and confidence.
- Root-cause category and recommended prevention/correction.

### D. Corporate service detail
- Customer/agency/service name and service ID (sensitive customer fields subject to role access).
- Service endpoint, handoff/device and route reference.
- Service symptom, availability/quality observation and coordination note.
- Do not assume all Corporate services have identical CPE/router topology; capture service-specific equipment as applicable.

## 5. PM Ritel checklist fields

### A. Customer/service identity
- Customer name or controlled customer reference, service ID/SID, service package/bandwidth if approved.
- Service address/area and customer endpoint coordinates where available.
- Related incident/ticket reference and service impact.

### B. Distribution path
- OLT name/code and PON/port.
- FDT code, port/splitter and condition.
- FAT code, port/splitter and condition.
- Distribution cable/span, core/fiber and route reference.
- Customer drop cable and ONT/customer endpoint condition.
- Path order and connection notes, including unknown/unverified links.

### C. Optical readings
Each reading must capture:
- Measurement point (OLT/PON, FDT, FAT, customer/ONT or other).
- Direction (downstream/upstream) and wavelength if applicable.
- Value and unit (dBm or dB as appropriate); never mix power level and attenuation loss.
- Instrument/method and measurement date/time.
- Reference/threshold source used for interpretation. Do not hard-code a pass/fail threshold until the operator's approved standard is supplied.
- Result: normal / warning / out-of-range / not measured, with reason.

### D. Service quality and recurrence
- Customer-reported symptom and observed symptom.
- LOS/LOF, intermittent, low optical level, packet loss/latency or other applicable category.
- Repeat incident references and period.
- Suspected fault segment, impact and recommendation.

## 6. Master network object model

A separate network-object catalog is required; do not repurpose `master_lokasi` (restricted to GH/GD and ZDT) or `master_pop` (POP facility catalog).

Minimum common attributes:
- Stable UUID, domain applicability, object type, unique operational code where available.
- Display name, parent/connected object references, area, address/location description.
- Latitude/longitude, coordinate source and verification status.
- Lifecycle status (active / inactive / retired / unknown), source system/file and last verification.
- Cable/service attributes stored in typed related records rather than a single overloaded text field.

Suggested OSP object types: Backbone route/span, cable, closure/joint, JB/MH, POP, Corporate service endpoint, access/handoff device.

Suggested Ritel object types: OLT, PON/port, FDT, FAT, distribution span, customer endpoint/service.

Hierarchy must allow real network topology (including branching) rather than assuming every route is a simple one-parent tree. Connections should be explicit edges with direction/order and validity dates where needed.

## 7. Shared dashboard contract

Keep OSP and Ritel totals separate, with a combined overview only as a roll-up:
- Planned, assigned, in progress, submitted/review, approved/closed.
- Findings by severity and object type.
- Repeat-fault objects/services based on verified incident links.
- Open and overdue follow-ups.
- Filters by domain, area, period, technician and object.
- Drill-down to object history and linked FOC/FOT incident reports.

Do not mix these counts with PM ISP `pm_schedule`, Form BB, or PM UGC stages.

## 8. Data protection, offline and evidence requirements

- Use authenticated SIPOP user registry and JWT email for authorization.
- Admin manages master objects and assignment; technician edits own assigned work, including corrections allowed by review workflow.
- No client-supplied role/owner is trusted for access decisions.
- Evidence must use private storage, resumable/retryable upload, durable draft references and explicit metadata state (pending/uploaded/failed).
- Do not delete source photos from the phone as a side effect of upload.
- Define metadata/object deletion together; preserve evidence for submitted/approved inspections.
- Prevent duplicate submission and duplicate photo metadata on retry.
- Offline draft and sync queue must survive refresh/browser close; resolve conflicts rather than silently overwriting newer server data.

## 9. Integration boundaries

- FOC/FOT remain incident-report modules. Link incident IDs to network objects through a controlled bridge; do not repurpose incident tables.
- PM ISP `pm_schedule` and `trx_form_bb` remain separate.
- PM UGC stages 1–4 and its PDF export remain unchanged.
- `master_lokasi` and `master_pop` remain unchanged.

## 10. Release blockers and acceptance gates

1. Reconcile the live Supabase migration ledger with checked-in migration files; do not synthesize missing migrations from migration names.
2. Confirm actual network master inventory and code conventions for Backbone/Corporate and OLT/FDT/FAT/customer paths.
3. Approve role/action matrix and technician correction/revision rules.
4. Finalize optical measurement standards/threshold source with operations.
5. Design additive schema, indexes, RLS, storage policies, backup and rollback plan.
6. Test with synthetic Admin and Technician accounts in an approved staging environment.
7. Regression-test login, mobile menu, PM ISP, PM UGC, FOC/FOT and report history.
8. Deploy only after explicit release approval.

**Current checkpoint:** the two menu shells exist in the isolated feature branch. This document defines the next implementation contract. No database writes or live release have been made.
