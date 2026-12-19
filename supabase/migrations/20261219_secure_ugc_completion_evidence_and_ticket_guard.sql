-- SIPOP security hardening (reviewed against live policy/trigger definitions).
-- Keep completion-evidence deletion Admin-only; the duplicate staff policy made
-- the Admin-only policy ineffective because permissive policies are OR-combined.
DROP POLICY IF EXISTS ugc_completion_evidence_delete_staff
ON public.trx_pm_ugc_completion_evidence;

-- This is a trigger function attached to pm_schedule, not an RPC endpoint.
-- Trigger execution does not require callers to have direct EXECUTE permission.
REVOKE ALL ON FUNCTION public.guard_pm_ticket_assignee_update()
FROM PUBLIC, anon, authenticated;

-- Preserve the platform/service maintenance path.
GRANT EXECUTE ON FUNCTION public.guard_pm_ticket_assignee_update()
TO service_role;

