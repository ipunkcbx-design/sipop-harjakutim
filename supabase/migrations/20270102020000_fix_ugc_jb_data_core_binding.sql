-- Fix JB Data Core binding and legacy cable defaults.
-- Existing survey JB rows are mirrored into the canonical object table with the same UUID.
-- This keeps map IDs stable and makes core/cable foreign keys resolve to the exact JB.
begin;

alter table public.trx_pm_ugc_cables
  alter column id set default gen_random_uuid(),
  alter column recorded_by_email set default coalesce(auth.jwt() ->> 'email','');

insert into public.trx_pm_ugc_objects
  (id, report_id, jenis_objek, kode_objek, lokasi, latitude, longitude)
select
  s.id,
  s.report_id,
  'JB',
  s.kode_item,
  s.lokasi,
  s.latitude,
  s.longitude
from public.trx_pm_ugc_survey_items s
where upper(coalesce(s.jenis_item,'')) = 'JB'
  and not exists (
    select 1 from public.trx_pm_ugc_objects o where o.id = s.id
  );

commit;
