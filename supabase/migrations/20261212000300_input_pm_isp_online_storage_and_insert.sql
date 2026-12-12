-- SIPOP INPUT PM ISP ONLINE
-- Private photo bucket and role-scoped upload/read policies.
-- Apply only after reviewing this migration in the Supabase SQL Editor.

-- 1) Private bucket for PM ISP evidence photos.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pm-isp-dokumentasi',
  'pm-isp-dokumentasi',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2) Only authenticated, active SIPOP users may upload.
-- Required object path: <lowercase-login-email>/<report-id>/<filename>
DROP POLICY IF EXISTS sipop_pm_isp_photo_upload ON storage.objects;
CREATE POLICY sipop_pm_isp_photo_upload
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'pm-isp-dokumentasi'
  AND (storage.foldername(name))[1] = lower(coalesce(auth.jwt() ->> 'email', ''))
  AND EXISTS (
    SELECT 1
    FROM public.sipop_user_access ua
    WHERE ua.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND ua.is_active = true
      AND ua.role IN ('admin', 'technician')
  )
);

-- 3) Active Admins can read all PM photos; active Technicians can read
-- only objects stored under their own email folder.
DROP POLICY IF EXISTS sipop_pm_isp_photo_read ON storage.objects;
CREATE POLICY sipop_pm_isp_photo_read
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'pm-isp-dokumentasi'
  AND EXISTS (
    SELECT 1
    FROM public.sipop_user_access ua
    WHERE ua.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND ua.is_active = true
      AND (
        ua.role = 'admin'
        OR (
          ua.role = 'technician'
          AND (storage.foldername(name))[1] = ua.email
        )
      )
  )
);

-- No UPDATE or DELETE policy is created for this bucket.
-- This prevents client-side replacement or deletion of evidence files.

-- 4) Allow authenticated clients to create PM records only when their
-- Google account is active in the SIPOP allowlist.
DROP POLICY IF EXISTS sipop_trx_form_bb_insert_active_user ON public.trx_form_bb;
CREATE POLICY sipop_trx_form_bb_insert_active_user
ON public.trx_form_bb
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.sipop_user_access ua
    WHERE ua.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND ua.is_active = true
      AND ua.role IN ('admin', 'technician')
  )
);

-- Remove write privileges from anonymous clients; keep existing SELECT
-- grant unchanged to avoid changing any current read integration.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
ON TABLE public.trx_form_bb FROM anon;

GRANT INSERT ON TABLE public.trx_form_bb TO authenticated;
