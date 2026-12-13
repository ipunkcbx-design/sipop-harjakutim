# SIPOP — Gangguan FOT (isolated rollout)

## Scope
This module records active-device and service/configuration faults only: Link Down, No ARP, No WiFi, Configuration Error, VLAN/Routing, Port Down, Device Unreachable, and other device/service symptoms. Physical fiber-route/cable faults are out of scope.

## Isolation guarantees
- Separate tables: `public.trx_gangguan_fot` and `public.trx_gangguan_fot_dokumentasi`.
- Separate private Storage bucket: `gangguan-fot-dokumentasi`.
- No writes to `trx_report_harian`, `trx_form_bb`, Google Sheets, Apps Script, AppSheet triggers, or existing Storage buckets.
- Work is isolated on branch `feature/form-gangguan-fot-isolated`; production `main` is untouched.
- The migration was applied to Supabase project `engyuzaleykweuymexso`; post-apply checks confirmed both tables exist with RLS enabled and the private bucket exists.
- `report-harian.html` is the unified Report Harian category selector with four choices: Gangguan FOT, FOC, Survey, and Migrasi.
- `gangguan-fot.html` is the Supabase-connected Gangguan FOT form reached from the selector. It uses the existing Supabase JS session and publishable key; no service-role key is present. Its POP selector loads `master_pop`; it supports a report-only typed location when the POP is absent from the master. Pelaksana UI is multi-select from active `sipop_user_access` accounts, with the current user preselected.
- FOC has an agreed field specification and a mobile-responsive preview at `gangguan-foc-preview.html`, linked from the Report Harian category selector. The preview loads `master_pop`, supports a report-only typed location, and shows pelaksana multi-select. It remains preview-only: no database writes or photo uploads are enabled. Survey and Migrasi remain inactive pending field agreement.
- `gangguan-fot-preview.html` remains a local-only preview.
- The standalone Gangguan FOT navigation entry has been removed. The existing Report Harian page now has a `Buat Report Harian` button that opens the unified selector.

## Data model
### trx_gangguan_fot
Stores ticket identity, POP, technician, device/service identifiers, fault category, symptom, investigation, cause, action, category-specific checks (JSONB), work status, verification, follow-up, creator and timestamps.

### trx_gangguan_fot_dokumentasi
Stores one row per uploaded evidence file with report ID, stage (`sebelum`, `proses`, `sesudah`), private object path, filename, caption, uploader and timestamp.

### Storage path convention
`<lowercase-auth-email>/<report-uuid>/<stage>/<uuid>.<jpg|png|webp>`

Bucket is private. Uploads are limited to JPEG, PNG, WebP, maximum 10 MiB per file. The client should upload with the signed-in Supabase user; never embed a service-role key in browser code.

## Authorization design
- Only active accounts in `sipop_user_access` can create reports and upload files.
- Technicians can read/update their own reports; active admins can read/update all reports.
- Documentation metadata access is scoped through the parent report.
- Storage objects are scoped by the first folder (authenticated email); admins can read/delete across this dedicated bucket.
- Policies and grants were checked after migration; end-to-end browser and per-role tests are still pending.

## Current rollout status
1. Migration applied and verified: both new tables have RLS enabled, the private bucket exists, and the FOT tables are empty pending a deliberate test submission.
2. `report-harian.html` created as the single entry point with four category choices.
3. Existing Report Harian page in `index.html` now links to the selector; the separate Gangguan FOT sidebar item was removed.
4. Gangguan FOT form remains at `gangguan-fot.html` and returns to the category selector.
5. FOC, Survey, and Migrasi choices are displayed but not yet active pending their form requirements.
6. No test report or test photos have been submitted yet. End-to-end browser testing remains pending.
7. Technician sign-in is not yet wired into the main SIPOP app; its existing Google OAuth gate only accepts the registered Admin ISP account.

## Safe rollout sequence
1. Review the unified Report Harian selector and confirm the four category labels and descriptions.
2. Review the FOC field preview; design and approve its isolated persistence model before enabling save/upload. Define Survey and Migrasi fields before activating those choices.
3. Test Admin access and one dummy Gangguan FOT report with dummy images in the feature-branch deployment.
4. Verify persistence after reload and inspect the report/documentation rows.
5. Extend sign-in for active technician accounts without changing the existing Admin login path.
6. Test technician ownership restrictions and admin cross-user access.
7. Do not merge this feature branch into `main` until user acceptance.

## Manual acceptance checklist
- [ ] Form is usable on a phone without horizontal scrolling.
- [ ] Conditional checks change correctly for each fault category.
- [ ] Before/process/after photos each have their own caption.
- [ ] Unsupported file types are rejected.
- [ ] An authenticated active Admin can open the integrated page.
- [ ] An authenticated active Technician can sign in through SIPOP and open the page (not yet implemented).
- [ ] A technician cannot read another technician's report or files.
- [ ] An inactive account cannot create or access FOT records.
- [ ] An admin can inspect reports for operational follow-up.
- [ ] FOT test record and photos persist after reload.
- [ ] Existing AppSheet sync triggers and tables remain unchanged.


## Unified Report Harian category design
- `report-harian.html` is the single category-selection entry point.
- `REPORT_HARIAN_FORM_SPEC_DRAFT.md` contains the draft common fields and proposed FOC, Survey, and Migrasi fields. Sections C–E are proposals only and must be validated before implementation.
- Important architecture gap: the current FOT form writes to dedicated FOT tables, while the legacy Report Harian list reads `trx_report_harian`. It is not yet one consolidated data store. A new-generation parent/detail model is proposed in the draft specification, but no such schema has been created or applied.


## Master POP and team pelaksana decisions
- POP/Lokasi is selected from searchable `public.master_pop` across all regions. An unlisted location can be typed for that report only; it does not create a master row.
- Pelaksana is an EnumList/multi-select sourced from active Google accounts registered in `sipop_user_access`; current signed-in account is preselected.
- **Known access blocker:** the current SELECT policy on `sipop_user_access` only permits each user to read their own row. The browser therefore cannot enumerate the full active team. No policy or database change has been applied. A safe read-only team directory mechanism must be approved before this behavior can be fully verified.
- FOT persistence schema stores `technician_name` as text; current implementation stores selected display names joined by comma. If future reporting needs reliable per-person filtering, a normalized child table or JSON-compatible column should be considered in a separately approved migration.


## FOT field refinements — 13 Dec 2026
- POP/Lokasi is now a text search field with inline matching results, not a native dropdown. Search checks POP name, code, and area. Selecting a Master POP stores its code/name and fills Area. A typed unlisted location can be explicitly selected and is stored on the report only; it does not insert into `master_pop`.
- Device type options now include SDH, PDH, and Mikrotik.
- Pelaksana list now calls `public.get_sipop_active_team_directory()` instead of directly selecting `sipop_user_access`.
- The read-only RPC returns only email, display_name, and role for active Admin/Technician users, and only when the caller is an active Admin/Technician. Existing table RLS policies remain unchanged. RPC result count verified as 12 for an active SIPOP user.
- Production RPC definition is tracked in `supabase/migrations/20261213_create_sipop_active_team_directory.sql`.


## FOT PDF export
- After a successful insert into `trx_gangguan_fot` and documentation metadata insert, the form displays an **Export PDF Laporan** button for the saved report ID.
- `gangguan-fot-report.html?id=<report-uuid>` loads the saved report and documentation metadata using the signed-in Supabase user, creates short-lived signed URLs for private photos, and renders a 16:9 report aligned to `Contoh_Desain_Laporan_PM_ISP_SIPOP_Marunda.pptx`: SIPOP/PLN Icon Plus cover, executive-summary KPI cards, identity and technical detail pages, action/findings, grouped photo pages, and closing/sign-off page. Gangguan FOT-specific content replaces PM ISP electrical/rectifier sections.
- Report sections: cover, highlight, report identity, investigation/findings, action/results, then photo pages grouped by Sebelum/Proses/Sesudah. All uploaded images are included, six per documentation page, with captions/filename.
- PDF generation uses browser-side html2pdf.js; no service-role key, server PDF function, or legacy Report Harian/Form BB write is involved.
- The export page is protected by the existing report SELECT RLS and private bucket SELECT policy. End-to-end browser export, image CORS, and mobile download acceptance tests remain pending.
