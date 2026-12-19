-- Restrict PM UGC parent-project deletion to active Admin accounts.
-- Technician insert/update permissions and all child-table policies remain unchanged.
DROP POLICY IF EXISTS pm_ugc_reports_delete_admin_technician
  ON public.trx_pm_ugc_reports;

CREATE POLICY pm_ugc_reports_delete_admin_only
  ON public.trx_pm_ugc_reports
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.sipop_user_access AS a
      WHERE lower(a.email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
        AND a.is_active = true
        AND a.role = 'admin'
    )
  );
