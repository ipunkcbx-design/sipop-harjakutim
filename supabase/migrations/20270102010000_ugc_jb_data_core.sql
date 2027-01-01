-- SIPOP UGC JB Data Core schema (additive; does not alter legacy tables)
-- Target: public schema. Apply only after review in the Supabase project.
begin;

create table if not exists public.trx_pm_ugc_core_units (
  id uuid primary key default gen_random_uuid(),
  cable_id uuid not null references public.trx_pm_ugc_cables(id) on delete restrict,
  tube_no integer not null check (tube_no > 0),
  core_no integer not null check (core_no > 0),
  core_color text,
  is_active boolean not null default true,
  created_by_email text not null default coalesce(auth.jwt() ->> 'email',''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cable_id, core_no),
  unique (cable_id, tube_no, core_no)
);

create table if not exists public.trx_pm_ugc_splitters (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references public.trx_pm_ugc_objects(id) on delete restrict,
  splitter_code text not null,
  splitter_type text not null default 'PLC',
  ratio text not null,
  input_capacity integer not null default 1 check (input_capacity > 0),
  output_capacity integer not null check (output_capacity > 0),
  condition text not null default 'Normal'
    check (condition in ('Normal','Rusak','Tidak diketahui')),
  notes text,
  is_active boolean not null default true,
  recorded_by_email text not null default coalesce(auth.jwt() ->> 'email',''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (object_id, splitter_code)
);

create table if not exists public.trx_pm_ugc_splitter_ports (
  id uuid primary key default gen_random_uuid(),
  splitter_id uuid not null references public.trx_pm_ugc_splitters(id) on delete restrict,
  port_no integer not null check (port_no > 0),
  port_type text not null check (port_type in ('INPUT','OUTPUT')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (splitter_id, port_type, port_no),
  unique (id, port_type)
);

create table if not exists public.trx_pm_ugc_core_connections (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references public.trx_pm_ugc_objects(id) on delete restrict,
  connection_type text not null
    check (connection_type in ('CORE_TO_CORE','CORE_TO_SPLITTER','SPLITTER_TO_CORE')),
  source_core_id uuid references public.trx_pm_ugc_core_units(id) on delete restrict,
  destination_core_id uuid references public.trx_pm_ugc_core_units(id) on delete restrict,
  splitter_port_id uuid references public.trx_pm_ugc_splitter_ports(id) on delete restrict,
  status_core text not null default 'Belum'
    check (status_core in ('Belum','Tersambung','Teruji')),
  is_active boolean not null default true,
  notes text,
  connected_by_email text not null default coalesce(auth.jwt() ->> 'email',''),
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (connection_type = 'CORE_TO_CORE'
      and source_core_id is not null and destination_core_id is not null
      and splitter_port_id is null)
    or
    (connection_type = 'CORE_TO_SPLITTER'
      and source_core_id is not null and destination_core_id is null
      and splitter_port_id is not null)
    or
    (connection_type = 'SPLITTER_TO_CORE'
      and source_core_id is null and destination_core_id is not null
      and splitter_port_id is not null)
  )
);

create unique index if not exists uq_ugc_connection_source_core_active
  on public.trx_pm_ugc_core_connections(source_core_id)
  where is_active and source_core_id is not null;
create unique index if not exists uq_ugc_connection_destination_core_active
  on public.trx_pm_ugc_core_connections(destination_core_id)
  where is_active and destination_core_id is not null;
create unique index if not exists uq_ugc_connection_splitter_port_active
  on public.trx_pm_ugc_core_connections(splitter_port_id)
  where is_active and splitter_port_id is not null;

create table if not exists public.trx_pm_ugc_core_history (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.trx_pm_ugc_core_connections(id) on delete restrict,
  event_type text not null check (event_type in ('Koneksi Baru','Revisi','Perubahan Status','Nonaktif')),
  old_value jsonb,
  new_value jsonb,
  changed_by_email text not null default coalesce(auth.jwt() ->> 'email',''),
  changed_at timestamptz not null default now(),
  reason text
);

create table if not exists public.trx_pm_ugc_closure (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null unique references public.trx_pm_ugc_objects(id) on delete restrict,
  seal_condition text check (seal_condition in ('Baik','Rusak','Tidak ada','Tidak diketahui')),
  label_condition text check (label_condition in ('Baik','Rusak','Tidak ada','Tidak diketahui')),
  closure_condition text check (closure_condition in ('Baik','Rusak','Retak','Tidak diketahui')),
  notes text,
  updated_by_email text not null default coalesce(auth.jwt() ->> 'email',''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trx_pm_ugc_closure_trays (
  id uuid primary key default gen_random_uuid(),
  closure_id uuid not null references public.trx_pm_ugc_closure(id) on delete restrict,
  tray_no integer not null check (tray_no > 0),
  capacity integer check (capacity is null or capacity > 0),
  condition text not null default 'Baik'
    check (condition in ('Baik','Penuh','Rusak','Tidak diketahui')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (closure_id, tray_no)
);

-- Validate that all endpoints belong to the selected JB and splitter port direction is correct.
create or replace function public.ugc_validate_core_connection()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_object_type text;
  v_source_object uuid;
  v_destination_object uuid;
  v_splitter_object uuid;
  v_port_type text;
  v_splitter_active boolean;
begin
  select jenis_objek into v_object_type
  from public.trx_pm_ugc_objects where id = new.object_id;
  if v_object_type is distinct from 'JB' then
    raise exception 'Data Core hanya dapat dicatat pada objek JB';
  end if;

  if new.source_core_id is not null then
    select c.object_id into v_source_object
    from public.trx_pm_ugc_core_units u
    join public.trx_pm_ugc_cables c on c.id = u.cable_id
    where u.id = new.source_core_id and u.is_active and c.is_active;
    if v_source_object is distinct from new.object_id then
      raise exception 'Core sumber tidak aktif atau bukan kabel pada JB ini';
    end if;
  end if;

  if new.destination_core_id is not null then
    select c.object_id into v_destination_object
    from public.trx_pm_ugc_core_units u
    join public.trx_pm_ugc_cables c on c.id = u.cable_id
    where u.id = new.destination_core_id and u.is_active and c.is_active;
    if v_destination_object is distinct from new.object_id then
      raise exception 'Core tujuan tidak aktif atau bukan kabel pada JB ini';
    end if;
  end if;

  if new.splitter_port_id is not null then
    select p.port_type, s.object_id, s.is_active
      into v_port_type, v_splitter_object, v_splitter_active
    from public.trx_pm_ugc_splitter_ports p
    join public.trx_pm_ugc_splitters s on s.id = p.splitter_id
    where p.id = new.splitter_port_id and p.is_active;
    if v_splitter_object is distinct from new.object_id or v_splitter_active is distinct from true then
      raise exception 'Port splitter tidak aktif atau bukan milik JB ini';
    end if;
    if new.connection_type = 'CORE_TO_SPLITTER' and v_port_type <> 'INPUT' then
      raise exception 'Core incoming harus menuju port INPUT splitter';
    end if;
    if new.connection_type = 'SPLITTER_TO_CORE' and v_port_type <> 'OUTPUT' then
      raise exception 'Koneksi dari splitter harus menggunakan port OUTPUT';
    end if;
  end if;

  -- Prevent the same physical core being allocated twice, including cross-direction reuse.
  if new.is_active then
    if new.source_core_id is not null and exists (
      select 1 from public.trx_pm_ugc_core_connections x
      where x.is_active and x.id <> new.id
        and (x.source_core_id = new.source_core_id or x.destination_core_id = new.source_core_id)
    ) then raise exception 'Core sumber sudah memiliki alokasi aktif'; end if;

    if new.destination_core_id is not null and exists (
      select 1 from public.trx_pm_ugc_core_connections x
      where x.is_active and x.id <> new.id
        and (x.source_core_id = new.destination_core_id or x.destination_core_id = new.destination_core_id)
    ) then raise exception 'Core tujuan sudah memiliki alokasi aktif'; end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_ugc_validate_core_connection on public.trx_pm_ugc_core_connections;
create trigger trg_ugc_validate_core_connection
before insert or update on public.trx_pm_ugc_core_connections
for each row execute function public.ugc_validate_core_connection();

create or replace function public.ugc_audit_core_connection()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.trx_pm_ugc_core_history(connection_id,event_type,new_value,changed_by_email)
    values (new.id,'Koneksi Baru',to_jsonb(new),coalesce(auth.jwt() ->> 'email',''));
    return new;
  elsif TG_OP = 'UPDATE' then
    insert into public.trx_pm_ugc_core_history(connection_id,event_type,old_value,new_value,changed_by_email,reason)
    values (
      new.id,
      case when old.is_active and not new.is_active then 'Nonaktif'
           when old.status_core is distinct from new.status_core then 'Perubahan Status'
           else 'Revisi' end,
      to_jsonb(old),to_jsonb(new),coalesce(auth.jwt() ->> 'email',''),new.notes
    );
    return new;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_ugc_audit_core_connection on public.trx_pm_ugc_core_connections;
create trigger trg_ugc_audit_core_connection
after insert or update on public.trx_pm_ugc_core_connections
for each row execute function public.ugc_audit_core_connection();

-- Validate core numbering against the cable's declared capacity (e.g. 48C, 144 Core).
create or replace function public.ugc_validate_core_unit()
returns trigger
language plpgsql
set search_path = public
as $
declare
  v_capacity_text text;
  v_capacity integer;
begin
  select kapasitas_core into v_capacity_text
  from public.trx_pm_ugc_cables
  where id = new.cable_id and is_active = true;
  if not found then
    raise exception 'Kabel tidak ditemukan atau tidak aktif';
  end if;
  v_capacity := nullif(substring(v_capacity_text from '[0-9]+'), '')::integer;
  if v_capacity is null then
    raise exception 'Kapasitas kabel belum valid; isi kapasitas numerik terlebih dahulu';
  end if;
  if new.core_no > v_capacity then
    raise exception 'Nomor core % melebihi kapasitas kabel % core', new.core_no, v_capacity;
  end if;
  return new;
end;
$;

drop trigger if exists trg_ugc_validate_core_unit on public.trx_pm_ugc_core_units;
create trigger trg_ugc_validate_core_unit
before insert or update on public.trx_pm_ugc_core_units
for each row execute function public.ugc_validate_core_unit();

-- A splitter can only be registered on a JB; one JB may have many splitter records.
create or replace function public.ugc_validate_splitter()
returns trigger
language plpgsql
set search_path = public
as $
declare v_object_type text;
begin
  select jenis_objek into v_object_type
  from public.trx_pm_ugc_objects where id = new.object_id;
  if v_object_type is distinct from 'JB' then
    raise exception 'Splitter hanya dapat didaftarkan pada objek JB';
  end if;
  if new.ratio ~ '^[0-9]+:[0-9]+
do $$
declare t text;
begin
  foreach t in array array[
    'trx_pm_ugc_core_units','trx_pm_ugc_splitters','trx_pm_ugc_splitter_ports',
    'trx_pm_ugc_core_connections','trx_pm_ugc_closure','trx_pm_ugc_closure_trays'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('grant select, insert, update, delete on public.%I to authenticated',t);
    execute format('drop policy if exists %I on public.%I',t||'_read_active',t);
    execute format('create policy %I on public.%I for select to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true))',t||'_read_active',t);
    execute format('drop policy if exists %I on public.%I',t||'_insert_team',t);
    execute format('create policy %I on public.%I for insert to authenticated with check (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician'')))',t||'_insert_team',t);
    execute format('drop policy if exists %I on public.%I',t||'_update_team',t);
    execute format('create policy %I on public.%I for update to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician''))) with check (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician'')))',t||'_update_team',t);
    execute format('drop policy if exists %I on public.%I',t||'_delete_admin',t);
    execute format('create policy %I on public.%I for delete to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role)=''admin''))',t||'_delete_admin',t);
  end loop;
end $$;

alter table public.trx_pm_ugc_core_history enable row level security;
grant select, insert on public.trx_pm_ugc_core_history to authenticated;
drop policy if exists trx_pm_ugc_core_history_read_active on public.trx_pm_ugc_core_history;
create policy trx_pm_ugc_core_history_read_active
  on public.trx_pm_ugc_core_history for select to authenticated
  using (exists (select 1 from public.sipop_user_access a
    where lower(a.email)=lower(coalesce(auth.jwt()->>'email','')) and a.is_active=true));
drop policy if exists trx_pm_ugc_core_history_insert_team on public.trx_pm_ugc_core_history;
create policy trx_pm_ugc_core_history_insert_team
  on public.trx_pm_ugc_core_history for insert to authenticated
  with check (exists (select 1 from public.sipop_user_access a
    where lower(a.email)=lower(coalesce(auth.jwt()->>'email','')) and a.is_active=true
      and lower(a.role) in ('admin','technician')));

commit;
 then
    if split_part(new.ratio,':',1)::integer <> new.input_capacity
       or split_part(new.ratio,':',2)::integer <> new.output_capacity then
      raise exception 'Rasio splitter harus sesuai kapasitas input dan output';
    end if;
  else
    raise exception 'Format rasio splitter harus seperti 1:8 atau 1:16';
  end if;
  return new;
end;
$;

drop trigger if exists trg_ugc_validate_splitter on public.trx_pm_ugc_splitters;
create trigger trg_ugc_validate_splitter
before insert or update on public.trx_pm_ugc_splitters
for each row execute function public.ugc_validate_splitter();

create or replace function public.ugc_validate_splitter_port()
returns trigger
language plpgsql
set search_path = public
as $
declare v_input integer; v_output integer; v_active boolean;
begin
  select input_capacity, output_capacity, is_active
    into v_input, v_output, v_active
  from public.trx_pm_ugc_splitters where id = new.splitter_id;
  if not found or v_active is not true then
    raise exception 'Splitter tidak ditemukan atau tidak aktif';
  end if;
  if new.port_type = 'INPUT' and new.port_no > v_input then
    raise exception 'Nomor port input melebihi kapasitas splitter';
  end if;
  if new.port_type = 'OUTPUT' and new.port_no > v_output then
    raise exception 'Nomor port output melebihi kapasitas splitter';
  end if;
  return new;
end;
$;

drop trigger if exists trg_ugc_validate_splitter_port on public.trx_pm_ugc_splitter_ports;
create trigger trg_ugc_validate_splitter_port
before insert or update on public.trx_pm_ugc_splitter_ports
for each row execute function public.ugc_validate_splitter_port();

-- RLS: active accounts can read; Admin/Technician can write; only Admin can delete mutable master/transaction rows.
do $$
declare t text;
begin
  foreach t in array array[
    'trx_pm_ugc_core_units','trx_pm_ugc_splitters','trx_pm_ugc_splitter_ports',
    'trx_pm_ugc_core_connections','trx_pm_ugc_closure','trx_pm_ugc_closure_trays'
  ] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('grant select, insert, update, delete on public.%I to authenticated',t);
    execute format('drop policy if exists %I on public.%I',t||'_read_active',t);
    execute format('create policy %I on public.%I for select to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true))',t||'_read_active',t);
    execute format('drop policy if exists %I on public.%I',t||'_insert_team',t);
    execute format('create policy %I on public.%I for insert to authenticated with check (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician'')))',t||'_insert_team',t);
    execute format('drop policy if exists %I on public.%I',t||'_update_team',t);
    execute format('create policy %I on public.%I for update to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician''))) with check (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role) in (''admin'',''technician'')))',t||'_update_team',t);
    execute format('drop policy if exists %I on public.%I',t||'_delete_admin',t);
    execute format('create policy %I on public.%I for delete to authenticated using (exists (select 1 from public.sipop_user_access a where lower(a.email)=lower(coalesce(auth.jwt()->>''email'','''')) and a.is_active=true and lower(a.role)=''admin''))',t||'_delete_admin',t);
  end loop;
end $$;

alter table public.trx_pm_ugc_core_history enable row level security;
grant select, insert on public.trx_pm_ugc_core_history to authenticated;
drop policy if exists trx_pm_ugc_core_history_read_active on public.trx_pm_ugc_core_history;
create policy trx_pm_ugc_core_history_read_active
  on public.trx_pm_ugc_core_history for select to authenticated
  using (exists (select 1 from public.sipop_user_access a
    where lower(a.email)=lower(coalesce(auth.jwt()->>'email','')) and a.is_active=true));
drop policy if exists trx_pm_ugc_core_history_insert_team on public.trx_pm_ugc_core_history;
create policy trx_pm_ugc_core_history_insert_team
  on public.trx_pm_ugc_core_history for insert to authenticated
  with check (exists (select 1 from public.sipop_user_access a
    where lower(a.email)=lower(coalesce(auth.jwt()->>'email','')) and a.is_active=true
      and lower(a.role) in ('admin','technician')));

commit;
