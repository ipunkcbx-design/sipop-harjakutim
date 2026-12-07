-- SIPOP HARJAKUTIM
-- Allow only the designated Google Admin to maintain the manual PM PDF link.
-- Existing history rows and other columns are not modified by this migration.

DROP POLICY IF EXISTS pm_history_2026_admin_update_pdf_link ON public.pm_history_2026;

CREATE POLICY pm_history_2026_admin_update_pdf_link
ON public.pm_history_2026
FOR UPDATE
TO authenticated
USING (
  lower(coalesce(auth.jwt() ->> 'email', '')) = 'jakban.harjakutim@gmail.com'
)
WITH CHECK (
  lower(coalesce(auth.jwt() ->> 'email', '')) = 'jakban.harjakutim@gmail.com'
);
