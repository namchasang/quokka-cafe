-- GM gem top-up (Paul, 17 Dec 2026). Run once in the Supabase SQL editor, after qc_gems.sql and qc_gm.sql.
-- Only accounts listed in qc_gm can call it; it adds p_gems (1..100000) to the caller's own account and logs it.
create or replace function public.qc_gm_add_gems(p_gems int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g int;
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if p_gems is null or p_gems < 1 or p_gems > 100000 then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
  insert into qc_accounts (user_id, gems) values (auth.uid(), p_gems)
    on conflict (user_id) do update set gems = qc_accounts.gems + p_gems, updated_at = now()
    returning gems into g;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (auth.uid(), 'gm', 'gm:' || gen_random_uuid()::text, p_gems);
  return jsonb_build_object('ok', true, 'gems', g);
end $$;
revoke execute on function public.qc_gm_add_gems(int) from public, anon;
grant execute on function public.qc_gm_add_gems(int) to authenticated;
