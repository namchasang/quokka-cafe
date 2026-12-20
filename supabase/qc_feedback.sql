-- In-game feedback (Paul, 20 Dec 2026: 'ทำช่องทางให้ feedback ในเกม'). Part 188-feedback sends it; read it in the Supabase table editor.
-- Signed-in players: 10 a day each. Signed-out players: anyone, but 300 an hour across everyone so a flood cannot fill the table.
create table if not exists public.qc_feedback (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid references auth.users on delete set null,
  email text,
  kind text not null check (kind in ('bug','idea','battle','other')),
  text text not null check (char_length(text) between 5 and 1000),
  meta jsonb not null default '{}'::jsonb,
  status text not null default 'new'   -- new / read / done (change it in the table editor)
);
alter table public.qc_feedback enable row level security;   -- no policies: only the dashboard (service role) reads it
create index if not exists qc_feedback_at on public.qc_feedback (at desc);

create or replace function public.qc_feedback_send(p_kind text, p_text text, p_meta jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); t text := btrim(coalesce(p_text, '')); m jsonb := coalesce(p_meta, '{}'::jsonb);
begin
  if p_kind not in ('bug','idea','battle','other') then return jsonb_build_object('ok', false, 'reason', 'kind'); end if;
  if char_length(t) < 5 or char_length(t) > 1000 then return jsonb_build_object('ok', false, 'reason', 'length'); end if;
  if jsonb_typeof(m) <> 'object' or length(m::text) > 2000 then m := '{}'::jsonb; end if;
  if me is not null then
    if (select count(*) from qc_feedback where user_id = me and at > now() - interval '1 day') >= 10 then
      return jsonb_build_object('ok', false, 'reason', 'limit'); end if;
  elsif (select count(*) from qc_feedback where user_id is null and at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'reason', 'limit');
  end if;
  insert into qc_feedback (user_id, email, kind, text, meta)
  values (me, (select email from auth.users where id = me), p_kind, t, m);
  return jsonb_build_object('ok', true);
end $$;
revoke execute on function public.qc_feedback_send(text, text, jsonb) from public;
grant execute on function public.qc_feedback_send(text, text, jsonb) to anon, authenticated;
