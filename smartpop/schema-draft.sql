-- SMART POP — schema draft only
-- Status: DESIGN / NOT EXECUTED
-- Target: future isolated development environment; NEVER run on production yet.
-- Existing SIPOP tables are intentionally untouched.

create table if not exists public.smartpop_devices (
  id uuid primary key default gen_random_uuid(),
  kode_pop text not null references public.master_pop(kode_pop) on update cascade on delete restrict,
  device_code text not null,
  device_name text not null,
  device_type text not null check (device_type in (
    'RECTIFIER','AC_METER','DC_METER','TEMPERATURE','ATS','GENSET','CCTV','GATEWAY','OTHER'
  )),
  vendor text,
  model text,
  install_status text not null default 'NOT_INSTALLED'
    check (install_status in ('PLANNED','NOT_INSTALLED','INSTALLED','DECOMMISSIONED')),
  commissioning_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kode_pop, device_code)
);

create table if not exists public.smartpop_sensors (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.smartpop_devices(id) on delete cascade,
  sensor_code text not null,
  sensor_type text not null,
  protocol text,
  communication_address text,
  metric_key text not null,
  unit text,
  configuration_status text not null default 'NOT_CONFIGURED'
    check (configuration_status in ('NOT_CONFIGURED','CONFIGURED','DISABLED')),
  created_at timestamptz not null default now(),
  unique (device_id, sensor_code)
);

create table if not exists public.smartpop_telemetry (
  id bigint generated always as identity primary key,
  kode_pop text not null references public.master_pop(kode_pop) on update cascade on delete restrict,
  device_id uuid references public.smartpop_devices(id) on delete set null,
  sensor_id uuid references public.smartpop_sensors(id) on delete set null,
  recorded_at timestamptz not null,
  source text not null check (source in ('SIMULATION','LIVE','MANUAL')),
  metric_key text not null,
  metric_value numeric,
  unit text,
  quality_status text not null default 'UNKNOWN'
    check (quality_status in ('GOOD','BAD','UNCERTAIN','UNKNOWN')),
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  check (source <> 'LIVE' or (device_id is not null and sensor_id is not null))
);

create table if not exists public.smartpop_events (
  id bigint generated always as identity primary key,
  kode_pop text not null references public.master_pop(kode_pop) on update cascade on delete restrict,
  device_id uuid references public.smartpop_devices(id) on delete set null,
  telemetry_id bigint references public.smartpop_telemetry(id) on delete set null,
  source text not null check (source in ('SIMULATION','LIVE','MANUAL')),
  event_type text not null,
  severity text not null default 'INFO'
    check (severity in ('INFO','WARNING','CRITICAL')),
  title text not null,
  description text,
  event_status text not null default 'OPEN'
    check (event_status in ('OPEN','ACKNOWLEDGED','RESOLVED','CLOSED')),
  occurred_at timestamptz not null default now(),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists smartpop_devices_pop_idx
  on public.smartpop_devices (kode_pop);
create index if not exists smartpop_sensors_device_idx
  on public.smartpop_sensors (device_id);
create index if not exists smartpop_telemetry_pop_time_idx
  on public.smartpop_telemetry (kode_pop, recorded_at desc);
create index if not exists smartpop_telemetry_sensor_time_idx
  on public.smartpop_telemetry (sensor_id, recorded_at desc);
create index if not exists smartpop_events_pop_time_idx
  on public.smartpop_events (kode_pop, occurred_at desc);

-- Lock all four tables by default. Add narrowly scoped role policies only
-- after the actual SIPOP authorization model has been reviewed.
alter table public.smartpop_devices enable row level security;
alter table public.smartpop_sensors enable row level security;
alter table public.smartpop_telemetry enable row level security;
alter table public.smartpop_events enable row level security;

comment on table public.smartpop_devices is 'Smart POP device inventory; schema draft, not yet deployed.';
comment on table public.smartpop_sensors is 'Smart POP sensor/configuration inventory; schema draft, not yet deployed.';
comment on table public.smartpop_telemetry is 'Smart POP telemetry with explicit SIMULATION/LIVE/MANUAL source; schema draft, not yet deployed.';
comment on table public.smartpop_events is 'Smart POP event history; schema draft, not yet deployed.';
