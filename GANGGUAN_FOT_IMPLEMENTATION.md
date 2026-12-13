# SIPOP — Gangguan FOT (isolated rollout)

## Scope
This module records active-device and service/configuration faults only: Link Down, No ARP, No WiFi, Configuration Error, VLAN/Routing, Port Down, Device Unreachable, and other device/service symptoms. Physical fiber-route/cable faults are out of scope.

## Isolation guarantees
- Separate tables: `public.trx_gangguan_fot` and `public.trx_gangguan_fot_dokumentasi`.
- Separate private Storage bucket: `gangguan-fot-dokumentasi`.
- No writes to `trx_report_harian`, `trx_form_bb`, Google Sheets, Apps Script, AppSheet triggers, or existing Storage buckets.
- Work is isolated on branch `feature/form-gangguan-fot-isolated`; production `main` is untouched.
- The migration was applied to Supabase project `engyuzaleykweuymexso`; post-apply checks confirmed both tables exist with RLS enabled and the private bucket exists.
- `gangguan-fot.html` is the Supabase-connected form page. It uses the existing Supabase JS session and publishable key; no service-role key is present.
- `gangguan-fot-preview.html` remains a local-only preview.
- The SIPOP navigation entry is currently Admin-only because the current main-app Google OAuth acceptance flow only admits the registered Admin ISP email. Technician sign-in must be extended separately before technicians can use this integrated page.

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
- Recheck policies and grants in a non-production test before applying the migration.

## Safe rollout sequence
1. Review this branch and test the standalone form preview on phone and desktop.
2. Review the SQL migration and RLS policies.
3. Apply the migration only after explicit production rollout approval; first verify project backup/restore readiness.
4. Verify new tables and private bucket exist, and verify existing AppSheet tables and triggers are unchanged.
5. Connect the form using the existing signed-in Supabase session (no service-role key in frontend).
6. Test with one dummy report and three dummy images; confirm technician/admin access rules.
7. Only then add a navigation entry in the SIPOP main application. Do not merge this feature branch into `main` until user acceptance.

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
