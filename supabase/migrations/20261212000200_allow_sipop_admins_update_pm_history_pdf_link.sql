-- SIPOP HARJAKUTIM
-- Extend PM PDF-link update permission to every active SIPOP Google Admin
-- in the allowlist, including Purnomosidi. Requires the user-access migration.

DROP POLICY IF EXISTS pm_history_2026_admin_update_pdf_link ON public.pm_history_2026;

CREATE POLICY pm_history_2026_admin_update_pdf_link
ON public.pm_history_2026
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.sipop_user_access ua
    WHERE ua.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND ua.role = 'admin'
      AND ua.is_active = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.sipop_user_access ua
    WHERE ua.email = lower(coalesce(auth.jwt() ->> 'email', ''))
      AND ua.role = 'admin'
      AND ua.is_active = true
  )
);
