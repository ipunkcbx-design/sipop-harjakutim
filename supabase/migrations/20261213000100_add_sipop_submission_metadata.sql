-- SIPOP INPUT PM ISP ONLINE
-- Additive metadata for idempotent online submissions.
-- DRAFT ONLY: review and test before applying to Supabase.
-- Existing AppSheet columns, rows, grants, policies and integrations are not changed here.

ALTER TABLE public.trx_form_bb
  ADD COLUMN IF NOT EXISTS client_submission_id uuid,
  ADD COLUMN IF NOT EXISTS submitted_by_email text,
  ADD COLUMN IF NOT EXISTS submission_status text,
  ADD COLUMN IF NOT EXISTS photo_manifest jsonb,
  ADD COLUMN IF NOT EXISTS pdf_storage_path text,
  ADD COLUMN IF NOT EXISTS pdf_generated_at timestamptz;

-- NULL values are retained for historical AppSheet rows.
-- A non-NULL client_submission_id can belong to only one report.
CREATE UNIQUE INDEX IF NOT EXISTS trx_form_bb_client_submission_id_uidx
  ON public.trx_form_bb (client_submission_id)
  WHERE client_submission_id IS NOT NULL;

COMMENT ON COLUMN public.trx_form_bb.client_submission_id IS
  'Stable client-generated UUID used to make SIPOP report submission idempotent.';
COMMENT ON COLUMN public.trx_form_bb.submitted_by_email IS
  'Authenticated SIPOP submitter email; must be populated from verified auth session.';
COMMENT ON COLUMN public.trx_form_bb.submission_status IS
  'SIPOP submission/PDF workflow status; nullable for legacy AppSheet rows.';
COMMENT ON COLUMN public.trx_form_bb.photo_manifest IS
  'Metadata and private Storage paths for report photos; never store base64 image data.';
COMMENT ON COLUMN public.trx_form_bb.pdf_storage_path IS
  'Private Storage path to generated report PDF.';
COMMENT ON COLUMN public.trx_form_bb.pdf_generated_at IS
  'Timestamp when report PDF generation completed successfully.';
