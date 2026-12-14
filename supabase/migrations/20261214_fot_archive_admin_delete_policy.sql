-- Admin-only permanent deletion for the isolated Gangguan FOT archive.
grant delete on public.trx_gangguan_fot to authenticated;
grant delete on public.trx_gangguan_fot_dokumentasi to authenticated;

drop policy if exists fot_report_delete_admin on public.trx_gangguan_fot;
create policy fot_report_delete_admin
on public.trx_gangguan_fot for delete to authenticated
using (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);

drop policy if exists fot_document_delete_admin on public.trx_gangguan_fot_dokumentasi;
create policy fot_document_delete_admin
on public.trx_gangguan_fot_dokumentasi for delete to authenticated
using (
  exists (
    select 1 from public.sipop_user_access ua
    where ua.email = lower(coalesce(auth.jwt() ->> 'email',''))
      and ua.role = 'admin' and ua.is_active = true
  )
);