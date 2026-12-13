-- SIPOP Gangguan FOT: isolated schema and private documentation storage.
-- Safe by design: creates only new objects with dedicated fot_* names.
-- Does NOT alter AppSheet tables, triggers, views, or existing buckets.

create table if not exists public.trx_gangguan_fot (
  id uuid primary key default gen_random_uuid(),
  incident_no text not null,
  reported_at timestamptz not null default now(),
  pop_name text not null,
  area text,
  technician_name text not null,
  device_type text not null,
  hostname text,
  device_ip text,
  interface_port text,
  service_identity text,
  fault_category text not null,
  symptom_description text,
  investigation_checks text not null,
  findings_cause text,
  action_taken text not null,
  config_change_notes text,
  conditional_checks jsonb not null default '{}'::jsonb,
  work_status text not null check (work_status in ('Selesai','Belum Selesai','Monitoring')),
  finished_at timestamptz,
  verification_result text,
  follow_up text,
  documentation_notes text,
  created_by text not null default lower(coalesce(auth.jwt() ->> 'email','')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_trx_gangguan_fot_reported_at
  on public.trx_gangguan_fot (reported_at desc);
create index if not exists idx_trx_gangguan_fot_incident_no
  on public.trx_gangguan_fot (incident_no);
create index if not exists idx_trx_gangguan_fot_created_by
  on public.trx_gangguan_fot (created_by);

create table if not exists public.trx_gangguan_fot_dokumentasi (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.trx_gangguan_fot(id) on delete cascade,
  stage text not null check (stage in ('sebelum','proses','sesudah')),
  file_path text not null unique,
  file_name text,
  caption text,
  uploaded_by text not null default lower(coalesce(auth.jwt() ->> 'email','')),
  created_at timestamptz not null default now()
);

create index if not exists idx_fot_dokumentasi_report_id
  on public.trx_gangguan_fot_dokumentasi (report_id);

alter table public.trx_gangguan_fot enable row level security;
alter table public.trx_gangguan_fot_dokumentasi enable row level security;

drop policy if exists fot_report_select_own_or_admin on public.trx_gangguan_fot;
create policy fot_report_select_own_or_admin
on public.trx_gangguan_fot for select to authenticated
using (
  (created_by = lower(coalesce(auth.jwt() ->> 'email','')) and exists (select 1 from public.sipop_user_access ua where ua.email = lower(coalesce(auth.jwt() ->> 'email','')) and ua.is_active = true))
  or exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

drop policy if exists fot_report_insert_active_user on public.trx_gangguan_fot;
create policy fot_report_insert_active_user
on public.trx_gangguan_fot for insert to authenticated
with check (
  created_by = lower(coalesce(auth.jwt() ->> 'email',''))
  and exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.is_active = true
  )
);

drop policy if exists fot_report_update_own_or_admin on public.trx_gangguan_fot;
create policy fot_report_update_own_or_admin
on public.trx_gangguan_fot for update to authenticated
using (
  (
    created_by = lower(coalesce(auth.jwt() ->> 'email',''))
    and exists (
      select 1 from public.sipop_user_access ua
      where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
        and ua.is_active = true
    )
  )
  or exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
)
with check (
  (
    created_by = lower(coalesce(auth.jwt() ->> 'email',''))
    and exists (
      select 1 from public.sipop_user_access ua
      where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
        and ua.is_active = true
    )
  )
  or exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

drop policy if exists fot_document_select_via_report on public.trx_gangguan_fot_dokumentasi;
create policy fot_document_select_via_report
on public.trx_gangguan_fot_dokumentasi for select to authenticated
using (
  exists (
    select 1 from public.trx_gangguan_fot r
    where r.id = report_id
      and (
        (r.created_by = lower(coalesce(auth.jwt() ->> 'email','')) and exists (select 1 from public.sipop_user_access ua where ua.email = lower(coalesce(auth.jwt() ->> 'email','')) and ua.is_active = true))
        or exists (
          select 1 from public.sipop_user_access ua
          where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
            and ua.role = 'admin' and ua.is_active = true
        )
      )
  )
);

drop policy if exists fot_document_insert_via_report on public.trx_gangguan_fot_dokumentasi;
create policy fot_document_insert_via_report
on public.trx_gangguan_fot_dokumentasi for insert to authenticated
with check (
  uploaded_by = lower(coalesce(auth.jwt() ->> 'email',''))
  and exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.is_active = true
  )
  and exists (
    select 1 from public.trx_gangguan_fot r
    where r.id = report_id
      and r.created_by = lower(coalesce(auth.jwt() ->> 'email',''))
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gangguan-fot-dokumentasi',
  'gangguan-fot-dokumentasi',
  false,
  10485760,
  array['image/jpeg','image/png','image/webp']
)
on conflict (id) do nothing;

drop policy if exists fot_storage_insert_own_folder on storage.objects;
create policy fot_storage_insert_own_folder
on storage.objects for insert to authenticated
with check (
  bucket_id = 'gangguan-fot-dokumentasi'
  and (storage.foldername(name))[1] = lower(coalesce(auth.jwt() ->> 'email',''))
  and exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.is_active = true
  )
);

drop policy if exists fot_storage_select_own_or_admin on storage.objects;
create policy fot_storage_select_own_or_admin
on storage.objects for select to authenticated
using (
  bucket_id = 'gangguan-fot-dokumentasi'
  and (
    ((storage.foldername(name))[1] = lower(coalesce(auth.jwt() ->> 'email','')) and exists (select 1 from public.sipop_user_access ua where ua.email = lower(coalesce(auth.jwt() ->> 'email','')) and ua.is_active = true))
    or exists (
      select 1 from public.sipop_user_access ua
      where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
        and ua.role = 'admin' and ua.is_active = true
    )
  )
);

drop policy if exists fot_storage_delete_own_or_admin on storage.objects;
create policy fot_storage_delete_own_or_admin
on storage.objects for delete to authenticated
using (
  bucket_id = 'gangguan-fot-dokumentasi'
  and (
    (
      (storage.foldername(name))[1] = lower(coalesce(auth.jwt() ->> 'email',''))
      and exists (
        select 1 from public.sipop_user_access ua
        where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
          and ua.is_active = true
      )
    )
    or exists (
      select 1 from public.sipop_user_access ua
      where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
        and ua.role = 'admin' and ua.is_active = true
    )
  )
);

-- Explicit table privileges for the SIPOP authenticated client.
grant select, insert, update on public.trx_gangguan_fot to authenticated;
grant select, insert on public.trx_gangguan_fot_dokumentasi to authenticated;
