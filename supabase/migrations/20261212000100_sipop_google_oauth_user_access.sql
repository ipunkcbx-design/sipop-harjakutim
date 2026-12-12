-- SIPOP Google OAuth allowlist and role mapping.
-- Safe to run more than once.

create table if not exists public.sipop_user_access (
  email text primary key,
  display_name text not null,
  role text not null check (role in ('admin', 'technician')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sipop_user_access_email_lowercase check (email = lower(email))
);

alter table public.sipop_user_access enable row level security;

revoke all on public.sipop_user_access from anon;
grant select on public.sipop_user_access to authenticated;

drop policy if exists "SIPOP users can read their own access" on public.sipop_user_access;
create policy "SIPOP users can read their own access"
  on public.sipop_user_access
  for select
  to authenticated
  using (
    is_active = true
    and email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- Client-side users can never edit the allowlist. Manage this table only
-- from the Supabase SQL Editor / trusted administrative environment.
insert into public.sipop_user_access (email, display_name, role, is_active)
values
  ('jakban.harjakutim@gmail.com', 'Admin ISP', 'admin', true),
  ('ipunkcbx@gmail.com', 'Purnomosidi', 'admin', true),
  ('ridhanhakim@gmail.com', 'Ridhan Hibatul Hakimi', 'technician', true),
  ('hasan.syazali@gmail.com', 'Hasan Syazali', 'technician', true),
  ('senggol.city@gmail.com', 'Rusdiansyah', 'technician', true),
  ('sitepoe86@gmail.com', 'Roni Lumbarta Sitepu', 'technician', true),
  ('bayu.devanda@gmail.com', 'Bayu Devanda P', 'technician', true),
  ('ahmadfakih825@gmail.com', 'Ahmad Fsqih', 'technician', true),
  ('rizki_ado@yahoo.co.id', 'Mohamad Rizki', 'technician', true),
  ('bambangpriyanto917@gmail.com', 'Bambang Priyanto', 'technician', true),
  ('jikije@gmail.com', 'Herdyatmoko', 'technician', true)
on conflict (email) do update
set display_name = excluded.display_name,
    role = excluded.role,
    is_active = excluded.is_active,
    updated_at = now();
