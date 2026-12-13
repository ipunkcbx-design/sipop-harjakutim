-- Read-only team directory for the FOT/FOC EnumList.
-- Exposes only active Admin/Technician display identity to authenticated,
-- active SIPOP users. Does not change existing RLS policies.
create or replace function public.get_sipop_active_team_directory()
returns table (email text, display_name text, role text)
language sql
stable
security definer
set search_path = ''
as $$
  select lower(u.email)::text, coalesce(u.display_name, u.email)::text, lower(u.role)::text
  from public.sipop_user_access u
  where u.is_active = true
    and lower(u.role) in ('admin', 'technician')
    and exists (
      select 1
      from public.sipop_user_access caller
      where lower(caller.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
        and caller.is_active = true
        and lower(caller.role) in ('admin', 'technician')
    )
  order by u.display_name;
$$;

revoke all on function public.get_sipop_active_team_directory() from public, anon;
grant execute on function public.get_sipop_active_team_directory() to authenticated;
