-- SIPOP HARJAKUTIM
-- Add Work Order reference to PM schedule for matching with Form BB.
-- Safe additive migration: existing schedule records are preserved.

ALTER TABLE public.pm_schedule
  ADD COLUMN IF NOT EXISTS no_wo text;

CREATE INDEX IF NOT EXISTS idx_pm_schedule_no_wo
  ON public.pm_schedule (no_wo);

COMMENT ON COLUMN public.pm_schedule.no_wo IS
  'Nomor WO untuk mencocokkan jadwal PM dengan laporan PM ISP Form BB (trx_form_bb.no_wo)';
