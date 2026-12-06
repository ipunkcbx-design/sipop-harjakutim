-- SIPOP Harjakutim: Master Lokasi GH/GD dan ZDT
-- Jalankan sekali di Supabase SQL Editor sebelum mengimpor CSV.

create table if not exists public.master_lokasi (
  id text primary key,
  jenis_lokasi text not null check (jenis_lokasi in ('GH_GD', 'ZDT')),
  kode_site text not null,
  area_zona text,
  nama_lokasi text,
  latitude double precision,
  longitude double precision,
  koordinat_asli text,
  status_koordinat text,
  tipe_kunci text,
  kode_kunci_1 text,
  kode_kunci_2 text,
  akses text,
  kode_site_tambahan text,
  koordinat_tambahan text,
  duplikat_kode_dalam_jenis boolean default false,
  baris_sumber integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_master_lokasi_jenis on public.master_lokasi (jenis_lokasi);
create index if not exists idx_master_lokasi_kode on public.master_lokasi (kode_site);
create index if not exists idx_master_lokasi_area on public.master_lokasi (area_zona);

alter table public.master_lokasi enable row level security;

drop policy if exists "master_lokasi_read_all" on public.master_lokasi;
create policy "master_lokasi_read_all"
on public.master_lokasi for select
to anon, authenticated
using (true);

-- Import CSV dilakukan melalui Supabase Dashboard > Table Editor > Import data from CSV.
-- Kebijakan ini sengaja read-only untuk mencegah penulisan publik lewat publishable key.
