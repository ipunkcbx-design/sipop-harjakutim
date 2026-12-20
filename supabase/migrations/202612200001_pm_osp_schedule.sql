-- SIPOP PM OSP schedule module (isolated from PM ISP)
-- Additive production-safe migration: creates only isolated PM OSP objects; does not alter PM ISP/UGC tables.
create table if not exists public.pm_osp_schedule (
  id uuid primary key default gen_random_uuid(),
  no_wo text not null,
  nama_pekerjaan text not null,
  jenis_jaringan text not null default 'FO Backbone',
  nama_lokasi text not null,
  kode_aset text,
  area text,
  tanggal_plan date not null,
  pelaksana text not null,
  pelaksana_email text not null,
  status text not null default 'PLANNED'
    check (status in ('PLANNED','ASSIGNED','IN_PROGRESS','SUBMITTED','DONE','MISSED')),
  catatan_admin text,
  catatan_teknisi text,
  created_by_email text not null default lower(coalesce(auth.jwt()->>'email','')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  started_at timestamptz,
  submitted_at timestamptz,
  completed_at timestamptz
);

create index if not exists pm_osp_schedule_plan_idx
  on public.pm_osp_schedule (tanggal_plan desc);
create index if not exists pm_osp_schedule_assignee_idx
  on public.pm_osp_schedule (lower(pelaksana_email), tanggal_plan desc);

alter table public.pm_osp_schedule enable row level security;

drop policy if exists pm_osp_schedule_read_active_team on public.pm_osp_schedule;
create policy pm_osp_schedule_read_active_team
on public.pm_osp_schedule for select to authenticated
using (
  exists (
    select 1 from public.sipop_user_access ua
    where lower(ua.email) = lower(coalesce(auth.jwt()->>'email',''))
      and ua.is_active = true
      and (
        ua.role = 'admin'
        or lower(pm_osp_schedule.pelaksana_email) = lower(coalesce(auth.jwt()->>'email',''))
      )
  )
);

drop policy if exists pm_osp_schedule_admin_insert on public.pm_osp_schedule;
create policy pm_osp_schedule_admin_insert
on public.pm_osp_schedule for insert to authenticated
with check (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt()->>'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

drop policy if exists pm_osp_schedule_admin_update on public.pm_osp_schedule;
create policy pm_osp_schedule_admin_update
on public.pm_osp_schedule for update to authenticated
using (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt()->>'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
)
with check (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt()->>'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

drop policy if exists pm_osp_schedule_admin_delete on public.pm_osp_schedule;
create policy pm_osp_schedule_admin_delete
on public.pm_osp_schedule for delete to authenticated
using (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt()->>'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

create or replace function public.pm_osp_update_ticket_status(
  p_ticket_id uuid,
  p_status text,
  p_note text default null
) returns public.pm_osp_schedule
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(coalesce(auth.jwt()->>'email',''));
  v_role text;
  v_row public.pm_osp_schedule;
begin
  select ua.role into v_role
  from public.sipop_user_access ua
  where ua.email = v_email and ua.is_active = true;

  if v_role is null then
    raise exception 'Akun SIPOP tidak aktif atau tidak terdaftar';
  end if;
  if v_role <> 'technician' then
    raise exception 'Fungsi ini hanya untuk teknisi';
  end if;
  if p_status not in ('IN_PROGRESS','SUBMITTED') then
    raise exception 'Status teknisi tidak diizinkan';
  end if;

  update public.pm_osp_schedule s
  set status = p_status,
      catatan_teknisi = coalesce(p_note, s.catatan_teknisi),
      started_at = case when p_status = 'IN_PROGRESS' then coalesce(s.started_at, now()) else s.started_at end,
      submitted_at = case when p_status = 'SUBMITTED' then now() else s.submitted_at end,
      updated_at = now()
  where s.id = p_ticket_id
    and lower(s.pelaksana_email) = v_email
    and s.status in ('PLANNED','ASSIGNED','IN_PROGRESS')
  returning s.* into v_row;

  if v_row.id is null then
    raise exception 'Tiket tidak ditemukan, bukan penugasan Anda, atau status sudah final';
  end if;
  return v_row;
end;
$$;

grant select, insert, update, delete on table public.pm_osp_schedule to authenticated;
revoke all on table public.pm_osp_schedule from anon;

revoke all on function public.pm_osp_update_ticket_status(uuid,text,text) from public, anon;
grant execute on function public.pm_osp_update_ticket_status(uuid,text,text) to authenticated;

comment on table public.pm_osp_schedule is
  'Jadwal PM OSP terpisah dari PM ISP; tabel operasional PM OSP.';
