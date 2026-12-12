# INPUT PM ISP ONLINE — Supabase setup

Branch: `feature/input-pm-isp-online`

## Migration added

`supabase/migrations/20261212000300_input_pm_isp_online_storage_and_insert.sql`

This migration:

- Creates/normalizes a **private** Storage bucket named `pm-isp-dokumentasi`.
- Allows authenticated, active SIPOP Admin/Technician accounts to upload JPEG, PNG, or WebP files up to 10 MiB each.
- Requires object paths in this form: `<lowercase-login-email>/<report-id>/<filename>`.
- Allows active Admins to read all files in this bucket and active Technicians to read only files under their own email folder.
- Creates an INSERT RLS policy for `public.trx_form_bb` for active allowlisted Admin/Technician accounts.
- Removes anonymous write privileges on `trx_form_bb`, while leaving its existing anonymous SELECT grant unchanged.
- Does not create client UPDATE or DELETE policies for Storage objects.

## Apply order and caution

The existing migrations `20261212000100` and `20261212000200` have already been applied by the project owner. Apply migration `20261212000300` in Supabase SQL Editor only after reviewing it.

After applying, verify:
1. The bucket exists and `public = false`.
2. Storage policies show INSERT and SELECT only for the intended bucket.
3. `trx_form_bb` has the new INSERT policy.
4. An authenticated active technician can insert a test report, while an unlisted account and anon cannot.

Do not treat this migration as completion of the online form. The current browser form still saves drafts to localStorage. The client-side upload and insert flow, reliable retry/idempotency, and automatic PDF generation still need implementation and end-to-end testing.

## Important remaining work

- Implement browser upload to Storage using the required email/report-id/file path.
- Insert `trx_form_bb` using the actual schema and existing `form_sections` / `raw_payload` format.
- Preserve drafts until Supabase confirms the record and all photos are uploaded.
- Implement automatic PDF creation from the persisted record and store the PDF using a deliberate access model.
- Add visible states for queued, uploading, submitted, PDF ready, and retry required.
- Test with `ispjakutim.jakban@gmail.com` and an Admin account.
