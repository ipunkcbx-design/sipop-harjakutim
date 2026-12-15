-- SIPOP PM UGC — DRAFT ONLY
-- DO NOT EXECUTE against production until schema, roles, and storage rules are approved.
-- Existing PM ISP / Report Harian tables are intentionally untouched.
--
-- Access model audited from current project:
--   public.sipop_user_access(email, display_name, role, is_active, ...)
--   authenticated JWT email is matched case-insensitively.
--   active roles admin/technician may write; active users may read.
--
-- Proposed private Storage bucket:
--   pm-ugc-dokumentasi (private, image/jpeg|png|webp, recommended 10 MiB limit)
--   object path: <report_uuid>/<object_uuid>/<evidence_uuid>.<ext>

begin;

create table if not exists public.trx_pm_ugc_reports (
  id uuid primary key,
  tanggal_pelaksanaan date not null,
  area text not null,
  nama_pelaksana text not null,
  catatan_umum text,
  created_by_email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trx_pm_ugc_objects (
  id uuid primary key,
  report_id uuid not null references public.trx_pm_ugc_reports(id) on delete cascade,
  jenis_objek text not null check (jenis_objek in ('MH','JB','FAT','FDT','Kabel UGC','Lainnya')),
  kode_objek text,
  lokasi text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  status text not null default 'Plan' check (status in ('Plan','On Progress','Done','Pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trx_pm_ugc_actions (
  id uuid primary key,
  object_id uuid not null references public.trx_pm_ugc_objects(id) on delete cascade,
  plan text,
  action text,
  keterangan text,
  recorded_by_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.trx_pm_ugc_evidence (
  id uuid primary key,
  object_id uuid not null references public.trx_pm_ugc_objects(id) on delete cascade,
  kategori text not null check (kategori in ('Sebelum','Proses','Sesudah')),
  storage_path text not null unique,
  caption text,
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp')),
  file_size_bytes bigint check (file_size_bytes > 0),
  uploaded_by_email text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pm_ugc_objects_report on public.trx_pm_ugc_objects(report_id);
create index if not exists idx_pm_ugc_actions_object on public.trx_pm_ugc_actions(object_id, created_at);
create index if not exists idx_pm_ugc_evidence_object on public.trx_pm_ugc_evidence(object_id, created_at);
create index if not exists idx_pm_ugc_reports_date on public.trx_pm_ugc_reports(tanggal_pelaksanaan desc);

alter table public.trx_pm_ugc_reports enable row level security;
alter table public.trx_pm_ugc_objects enable row level security;
alter table public.trx_pm_ugc_actions enable row level security;
alter table public.trx_pm_ugc_evidence enable row level security;

-- Read: active accounts registered in sipop_user_access (currently Admin/Technician).
create policy "pm_ugc_reports_read_active_accounts" on public.trx_pm_ugc_reports
for select to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email','')) and a.is_active = true
));

create policy "pm_ugc_reports_insert_admin_technician" on public.trx_pm_ugc_reports
for insert to authenticated
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_reports_update_admin_technician" on public.trx_pm_ugc_reports
for update to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
))
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_objects_read_active_accounts" on public.trx_pm_ugc_objects
for select to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email','')) and a.is_active = true
));

create policy "pm_ugc_objects_insert_admin_technician" on public.trx_pm_ugc_objects
for insert to authenticated
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_objects_update_admin_technician" on public.trx_pm_ugc_objects
for update to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
))
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_actions_read_active_accounts" on public.trx_pm_ugc_actions
for select to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email','')) and a.is_active = true
));

create policy "pm_ugc_actions_insert_admin_technician" on public.trx_pm_ugc_actions
for insert to authenticated
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_actions_update_admin_technician" on public.trx_pm_ugc_actions
for update to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
))
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_evidence_read_active_accounts" on public.trx_pm_ugc_evidence
for select to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email','')) and a.is_active = true
));

create policy "pm_ugc_evidence_insert_admin_technician" on public.trx_pm_ugc_evidence
for insert to authenticated
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

create policy "pm_ugc_evidence_update_admin_technician" on public.trx_pm_ugc_evidence
for update to authenticated
using (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
))
with check (exists (
  select 1 from public.sipop_user_access a
  where a.email = lower(coalesce(auth.jwt() ->> 'email',''))
    and a.is_active = true and a.role in ('admin','technician')
));

-- Storage bucket and policies are intentionally left as a separate approval step.
-- Do not create bucket or storage.objects policies from this draft without approval.

commit;
