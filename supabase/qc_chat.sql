-- Quokka Cafe: in-game chat with automatic moderation (Paul, 20 Dec 2026: 'แชท 1-3 เพิ่มระบบตรวจอัตโนมัติ')
-- Three ways to talk:
--   1) quick chat: a phrase or emote key (each player sees it in their own language), on World and with friends
--   2) free text with friends: needs a mutual friendship (friend code), never with someone who blocked you
--   3) free text on World: everyone signed in
-- Automatic moderation, all on the server (the game cannot skip it):
--   * contact details are refused: links, e-mail, phone numbers, social app handles (protects younger players)
--   * a word list (qc_chat_words): sev 1 = masked with ***, sev 2 = message refused, sev 3 = refused + a strike
--   * look-alike spelling is folded first (f.u.c.k, fuuuck, sh1t, $hit ...)
--   * rate limit: one message per 2 s, 12 a minute, no repeat of the same text within 30 s
--   * 3 strikes within an hour = 15 minutes muted; muted again the same day = 24 hours
--   * 3 reports from different players hide a message; 3 hidden messages in a day = 24 hours muted
--   * refused messages are kept in qc_chat_log for a GM to review; GM can hide messages and mute players
-- Run once in the Quokka Cafe Supabase project (SQL Editor -> New query -> paste -> Run). Safe to run again.

create table if not exists public.qc_chat_users (
  user_id uuid primary key references auth.users on delete cascade,
  fcode text unique not null,
  muted_until timestamptz,
  mutes int not null default 0,
  mute_day date,
  strikes int not null default 0,
  strike_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.qc_chat (
  id bigserial primary key,
  ch text not null check (ch = 'world' or ch ~ '^dm:[0-9a-f-]{36}:[0-9a-f-]{36}$'),
  user_id uuid not null references auth.users on delete cascade,
  nick text not null,
  kind text not null check (kind in ('quick','text')),
  body text not null check (char_length(body) between 1 and 160),
  hidden boolean not null default false,
  reports int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists qc_chat_ch_id on public.qc_chat (ch, id desc);
create index if not exists qc_chat_user_time on public.qc_chat (user_id, created_at desc);
create table if not exists public.qc_chat_friends (
  a uuid not null references auth.users on delete cascade,   -- who asked
  b uuid not null references auth.users on delete cascade,   -- who was asked
  ok boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a <> b)
);
create table if not exists public.qc_chat_blocks (
  user_id uuid not null references auth.users on delete cascade,
  blocked uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked)
);
create table if not exists public.qc_chat_reports (
  msg_id bigint not null references public.qc_chat on delete cascade,
  reporter uuid not null references auth.users on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (msg_id, reporter)
);
create table if not exists public.qc_chat_words (
  w text primary key,
  sev int not null check (sev between 1 and 3),
  whole boolean not null default false     -- true: only a whole word counts (ass in 'class' is fine)
);
create table if not exists public.qc_chat_log (
  id bigserial primary key,
  user_id uuid,
  ch text,
  body text,
  why text,
  created_at timestamptz not null default now()
);
-- the name shown in chat is one the player types in the game (Paul, 20 Dec 2026: 'ให้ผู้เล่นตั้งชื่อในเกมเองก่อนแชทครั้งแรก'),
-- never the Google name, so a real name is not shown on World chat
alter table public.qc_chat_users add column if not exists nick text;
alter table public.qc_chat_users add column if not exists nick_at timestamptz;
create unique index if not exists qc_chat_users_nick on public.qc_chat_users (lower(nick));
alter table public.qc_chat_users enable row level security;
alter table public.qc_chat enable row level security;
alter table public.qc_chat_friends enable row level security;
alter table public.qc_chat_blocks enable row level security;
alter table public.qc_chat_reports enable row level security;
alter table public.qc_chat_words enable row level security;
alter table public.qc_chat_log enable row level security;
-- no policies: only the functions below read or write these tables

-- starter word list (GM can add rows in the table editor). Kept short on purpose; the contact filter does most of the work.
insert into public.qc_chat_words (w, sev, whole) values
 ('fuck',3,false),('fck',2,true),('fuk',2,true),('shit',1,false),('bitch',3,false),('cunt',3,false),('dick',2,true),('cock',2,true),
 ('pussy',3,false),('slut',3,false),('whore',3,false),('bastard',2,false),('asshole',3,false),('ass',1,true),('damn',1,true),
 ('nigger',3,false),('nigga',3,false),('faggot',3,false),('fag',3,true),('retard',3,false),('rape',3,true),('kys',3,true),
 ('killyourself',3,false),('porn',3,false),('nude',3,false),('nudes',3,false),('sexy',2,true),('sex',2,true),('horny',3,false),
 ('ควย',3,false),('เหี้ย',3,false),('เย็ด',3,false),('สัส',3,false),('ไอ้สัด',3,false),('อีสัด',3,false),('ไอ้สัตว์',3,false),
 ('มึง',1,false),('แม่ง',1,false),('ชิบหาย',1,false),('ระยำ',2,false),('จัญไร',2,false),('หน้าหี',3,false),('อีดอก',3,false),
 ('操你',3,false),('傻逼',3,false),('他妈的',3,false),('死ね',3,false),('ちんこ',3,false),('씨발',3,false),('시발',3,false),
 ('병신',3,false),('개새끼',3,false),('bangsat',3,false),('kontol',3,false),('memek',3,false),('ngentot',3,false),('goblok',2,false)
on conflict (w) do nothing;

-- fold look-alike spelling: lower case, 0->o 1->i 3->e 4->a 5->s 7->t @->a $->s, drop everything that is not a letter,
-- squeeze 3+ repeats ('fuuuck' -> 'fuck')
create or replace function public.qc_chat_fold(p text) returns text language sql immutable as $$
  select regexp_replace(
           regexp_replace(translate(lower(coalesce(p,'')), '013457@$!|', 'oieastasii'), '[^[:alpha:]]', '', 'g'),
           '(.)\1{2,}', '\1', 'g')
$$;
create or replace function public.qc_chat_tokens(p text) returns text[] language sql immutable as $$
  select array_remove(regexp_split_to_array(
           regexp_replace(translate(lower(coalesce(p,'')), '013457@$', 'oieastas'), '(.)\1{2,}', '\1', 'g'),
           '[^[:alpha:]]+'), '')
$$;

-- check one text: returns {ok, body, sev, why}
create or replace function public.qc_chat_check(p text) returns jsonb language plpgsql stable set search_path = public as $$
declare t text := btrim(regexp_replace(coalesce(p,''), '\s+', ' ', 'g')); f text; tok text[]; r record; sev int := 0; out text; low text;
begin
  if t = '' then return jsonb_build_object('ok',false,'why','empty'); end if;
  if char_length(t) > 140 then return jsonb_build_object('ok',false,'why','long'); end if;
  low := lower(t);
  -- contact details (links, e-mail, phone numbers, social handles)
  if low ~ '(https?://|www\.|\m[a-z0-9-]+\.(com|net|org|io|gg|me|co|ly|app|xyz|tv|th|au|link|to)\M)'
     or low ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]'
     or regexp_replace(low, '[\s\-\.\(\)]', '', 'g') ~ '\d{7,}'
     or low ~ '(discord|instagram|insta\M|snapchat|\msnap\M|whatsapp|telegram|tiktok|facebook|\mfb\M|line ?id|\mig ?:|kik\M|wechat|kakao|ไลน์|ไอจี|เฟส)'
  then return jsonb_build_object('ok',false,'why','contact','sev',2); end if;
  f := qc_chat_fold(t); tok := qc_chat_tokens(t);
  for r in select w, s.sev as wsev, whole from qc_chat_words s loop
    if (r.whole and qc_chat_fold(r.w) = any (select qc_chat_fold(x) from unnest(tok) x))
       or (not r.whole and position(qc_chat_fold(r.w) in f) > 0)
       or (not r.whole and position(lower(r.w) in low) > 0) then
      sev := greatest(sev, r.wsev);
    end if;
  end loop;
  if sev >= 2 then return jsonb_build_object('ok',false,'why','words','sev',sev); end if;
  out := t;
  if sev = 1 then
    for r in select w from qc_chat_words where qc_chat_words.sev = 1 loop
      out := regexp_replace(out, '(?i)' || regexp_replace(r.w, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g'), repeat('*', char_length(r.w)), 'g');
    end loop;
  end if;
  -- shouting: a long line in capitals becomes lower case; 6+ of the same character become 3
  if char_length(out) > 10 and out = upper(out) and out <> lower(out) then out := lower(out); end if;
  out := regexp_replace(out, '(.)\1{5,}', '\1\1\1', 'g');
  return jsonb_build_object('ok',true,'body',out,'sev',sev);
end $$;

create or replace function public.qc_chat_dm(a uuid, b uuid) returns text language sql immutable as $$
  select 'dm:' || least(a,b)::text || ':' || greatest(a,b)::text
$$;
create or replace function public.qc_chat_friends_ok(a uuid, b uuid) returns boolean language sql stable set search_path = public as $$
  select exists(select 1 from qc_chat_friends where ok and ((qc_chat_friends.a = $1 and qc_chat_friends.b = $2) or (qc_chat_friends.a = $2 and qc_chat_friends.b = $1)))
$$;
create or replace function public.qc_chat_blocked(a uuid, b uuid) returns boolean language sql stable set search_path = public as $$
  select exists(select 1 from qc_chat_blocks where (user_id = $1 and blocked = $2) or (user_id = $2 and blocked = $1))
$$;

-- my chat profile: friend code, nick, mute, friends, requests, blocked
create or replace function public.qc_chat_me() returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); u qc_chat_users%rowtype; code text; n int := 0;
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  select * into u from qc_chat_users where user_id = me;
  if not found then
    loop
      code := upper(substr(translate(encode(extensions.gen_random_bytes(8),'base64'),'+/=0O1lI','KQXZ8W7P'),1,6));
      begin
        insert into qc_chat_users (user_id, fcode) values (me, code) returning * into u; exit;
      exception when unique_violation then n := n + 1; if n > 5 then raise; end if; end;
    end loop;
  end if;
  return jsonb_build_object('ok',true,'id',me,'fcode',u.fcode,
    'nick',u.nick,
    'muted_until',case when u.muted_until > now() then u.muted_until end,
    'friends',coalesce((select jsonb_agg(jsonb_build_object('id',x.o,'nick',coalesce(a.nick,'Friend'),'ok',x.ok,'mine',x.mine,'ch',qc_chat_dm(me,x.o)) order by a.nick)
       from (select case when f.a = me then f.b else f.a end o, f.ok, f.a = me mine from qc_chat_friends f where f.a = me or f.b = me) x
       left join qc_chat_users a on a.user_id = x.o),'[]'::jsonb),
    'blocked',coalesce((select jsonb_agg(jsonb_build_object('id',b.blocked,'nick',coalesce(a.nick,'Player'))) from qc_chat_blocks b left join qc_chat_users a on a.user_id = b.blocked where b.user_id = me),'[]'::jsonb));
end $$;

-- set my chat name: 3-16 characters, passes the chat check with no masked word, no contact details,
-- no staff-looking names, not taken; can be changed once a day after the first time
create or replace function public.qc_chat_set_nick(p_nick text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); u qc_chat_users%rowtype; n text := btrim(regexp_replace(coalesce(p_nick,''), '\s+', ' ', 'g')); chk jsonb;
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  perform qc_chat_me();
  select * into u from qc_chat_users where user_id = me;
  if u.nick is not null and u.nick_at > now() - interval '1 day' and lower(u.nick) <> lower(n) then return jsonb_build_object('ok',false,'why','nick_day'); end if;
  if char_length(n) < 3 or char_length(n) > 16 then return jsonb_build_object('ok',false,'why','nick_len'); end if;
  if n ~ '[<>@#/\\:"`]' or regexp_replace(n, '\D', '', 'g') ~ '\d{4,}' then return jsonb_build_object('ok',false,'why','nick_bad'); end if;
  if qc_chat_fold(n) ~ '(admin|moderator|^mod$|^gm$|gamemaster|official|support|staff|quokkacafe|anthropic|claude)' then return jsonb_build_object('ok',false,'why','nick_bad'); end if;
  chk := qc_chat_check(n);
  if not (chk->>'ok')::boolean or coalesce((chk->>'sev')::int,0) > 0 then return jsonb_build_object('ok',false,'why','nick_bad'); end if;
  if exists(select 1 from qc_chat_users where lower(nick) = lower(n) and user_id <> me) then return jsonb_build_object('ok',false,'why','nick_taken'); end if;
  update qc_chat_users set nick = n, nick_at = now() where user_id = me;
  return jsonb_build_object('ok',true,'nick',n);
end $$;

create or replace function public.qc_chat_strike(me uuid, p_ch text, p_body text, p_why text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare u qc_chat_users%rowtype;
begin
  insert into qc_chat_log (user_id, ch, body, why) values (me, p_ch, left(p_body, 200), p_why);
  select * into u from qc_chat_users where user_id = me for update;
  if u.strike_at is null or u.strike_at < now() - interval '1 hour' then u.strikes := 0; end if;
  u.strikes := u.strikes + 1;
  if u.strikes >= 3 then
    if u.mute_day = current_date then u.mutes := u.mutes + 1; else u.mutes := 1; u.mute_day := current_date; end if;
    u.muted_until := now() + case when u.mutes >= 2 then interval '24 hours' else interval '15 minutes' end;
    u.strikes := 0;
  end if;
  update qc_chat_users set strikes = u.strikes, strike_at = now(), muted_until = u.muted_until, mutes = u.mutes, mute_day = u.mute_day where user_id = me;
  return case when u.muted_until > now() then u.muted_until end;
end $$;
revoke execute on function public.qc_chat_strike(uuid,text,text,text) from public, anon, authenticated;

-- send: p_ch = 'world' or a dm channel; p_kind = 'quick' (a phrase key) or 'text'
create or replace function public.qc_chat_send(p_ch text, p_kind text, p_body text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); u qc_chat_users%rowtype; nk text; other uuid; chk jsonb; v_body text := btrim(coalesce(p_body,'')); m timestamptz; last record; v_id bigint;
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  perform qc_chat_me();
  select * into u from qc_chat_users where user_id = me;
  if u.muted_until > now() then return jsonb_build_object('ok',false,'why','muted','until',u.muted_until); end if;
  nk := u.nick;
  if nk is null or btrim(nk) = '' then return jsonb_build_object('ok',false,'why','nick'); end if;
  if p_ch is null or (p_ch <> 'world' and p_ch !~ '^dm:[0-9a-f-]{36}:[0-9a-f-]{36}$') then return jsonb_build_object('ok',false,'why','channel'); end if;
  if p_ch <> 'world' then
    if p_ch = qc_chat_dm(me, split_part(p_ch,':',2)::uuid) then other := split_part(p_ch,':',2)::uuid;
    elsif p_ch = qc_chat_dm(me, split_part(p_ch,':',3)::uuid) then other := split_part(p_ch,':',3)::uuid;
    else return jsonb_build_object('ok',false,'why','channel'); end if;
    if other = me or not qc_chat_friends_ok(me, other) then return jsonb_build_object('ok',false,'why','friends'); end if;
    if qc_chat_blocked(me, other) then return jsonb_build_object('ok',false,'why','blocked'); end if;
  end if;
  -- rate limit
  select c.created_at, c.body, c.kind into last from qc_chat c where c.user_id = me order by created_at desc limit 1;
  if found and last.created_at > now() - interval '2 seconds' then return jsonb_build_object('ok',false,'why','slow'); end if;
  if (select count(*) from qc_chat c2 where c2.user_id = me and c2.created_at > now() - interval '1 minute') >= 12 then return jsonb_build_object('ok',false,'why','slow'); end if;
  if found and last.body = v_body and last.created_at > now() - interval '30 seconds' then return jsonb_build_object('ok',false,'why','dup'); end if;
  if p_kind = 'quick' then
    if v_body !~ '^[a-z0-9_]{1,24}$' then return jsonb_build_object('ok',false,'why','quick'); end if;
  elsif p_kind = 'text' then
    chk := qc_chat_check(v_body);
    if not (chk->>'ok')::boolean then
      if chk->>'why' in ('contact','words') and coalesce((chk->>'sev')::int,0) >= 2 then
        if coalesce((chk->>'sev')::int,0) >= 3 or chk->>'why' = 'contact' then m := qc_chat_strike(me, p_ch, v_body, chk->>'why');
        else insert into qc_chat_log (user_id, ch, body, why) values (me, p_ch, left(v_body,200), chk->>'why'); end if;
      end if;
      return jsonb_build_object('ok',false,'why',chk->>'why','until',m);
    end if;
    v_body := chk->>'body';
  else return jsonb_build_object('ok',false,'why','kind'); end if;
  insert into qc_chat (ch, user_id, nick, kind, body) values (p_ch, me, left(nk,16), p_kind, v_body) returning qc_chat.id into v_id;
  return jsonb_build_object('ok',true,'id',v_id,'body',v_body);
end $$;

-- messages after p_after in one channel (newest 50), without senders I blocked
create or replace function public.qc_chat_since(p_ch text, p_after bigint default 0) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  if p_ch <> 'world' and not (p_ch ~ '^dm:' and position(me::text in p_ch) > 0) then return jsonb_build_object('ok',false,'why','channel'); end if;
  return jsonb_build_object('ok',true,'msgs',coalesce((select jsonb_agg(x order by x.id) from (
    select c.id, c.user_id uid, c.nick, c.kind, c.body, c.created_at at, c.user_id = me mine from qc_chat c
    where c.ch = p_ch and c.id > coalesce(p_after,0) and not c.hidden and c.created_at > now() - interval '3 days'
      and not exists(select 1 from qc_chat_blocks b where b.user_id = me and b.blocked = c.user_id)
    order by c.id desc limit 50) x),'[]'::jsonb));
end $$;

-- newest message id per channel I can read (unread badges): world + my friend chats
create or replace function public.qc_chat_heads() returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  return jsonb_build_object('ok',true,'heads',coalesce((select jsonb_object_agg(ch, mx) from (
    select ch, max(id) mx from qc_chat where not hidden and (ch = 'world' or (ch ~ '^dm:' and position(me::text in ch) > 0))
      and created_at > now() - interval '3 days' group by ch) h),'{}'::jsonb),
    'requests',(select count(*) from qc_chat_friends where b = me and not ok));
end $$;

create or replace function public.qc_chat_report(p_id bigint, p_reason text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c qc_chat%rowtype; n int; hid int;
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  select * into c from qc_chat where id = p_id;
  if not found or c.user_id = me then return jsonb_build_object('ok',false,'why','msg'); end if;
  insert into qc_chat_reports (msg_id, reporter, reason) values (p_id, me, left(p_reason,60)) on conflict do nothing;
  select count(*) into n from qc_chat_reports where msg_id = p_id;
  update qc_chat set reports = n, hidden = hidden or n >= 3 where id = p_id;
  if n >= 3 then
    select count(*) into hid from qc_chat where user_id = c.user_id and hidden and created_at > now() - interval '1 day';
    if hid >= 3 then update qc_chat_users set muted_until = greatest(coalesce(muted_until, now()), now() + interval '24 hours') where user_id = c.user_id; end if;
  end if;
  return jsonb_build_object('ok',true,'reports',n);
end $$;

create or replace function public.qc_chat_block(p_user uuid, p_on boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  if p_user is null or p_user = me then return jsonb_build_object('ok',false,'why','user'); end if;
  if p_on then insert into qc_chat_blocks (user_id, blocked) values (me, p_user) on conflict do nothing;
       delete from qc_chat_friends where (a = me and b = p_user) or (a = p_user and b = me);
  else delete from qc_chat_blocks where user_id = me and blocked = p_user; end if;
  return jsonb_build_object('ok',true);
end $$;

-- friend request by friend code; asking someone who already asked you makes you friends
create or replace function public.qc_chat_friend(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); o uuid;
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  perform qc_chat_me();
  select user_id into o from qc_chat_users where fcode = upper(btrim(coalesce(p_code,'')));
  if o is null then return jsonb_build_object('ok',false,'why','code'); end if;
  if o = me then return jsonb_build_object('ok',false,'why','self'); end if;
  if qc_chat_blocked(me, o) then return jsonb_build_object('ok',false,'why','code'); end if;
  if (select count(*) from qc_chat_friends where a = me and not ok and created_at > now() - interval '1 day') >= 20 then return jsonb_build_object('ok',false,'why','slow'); end if;
  if exists(select 1 from qc_chat_friends where a = o and b = me) then
    update qc_chat_friends set ok = true where a = o and b = me; return jsonb_build_object('ok',true,'friends',true);
  end if;
  insert into qc_chat_friends (a, b) values (me, o) on conflict do nothing;
  return jsonb_build_object('ok',true,'friends',exists(select 1 from qc_chat_friends where a = me and b = o and ok));
end $$;

create or replace function public.qc_chat_friend_answer(p_user uuid, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return jsonb_build_object('ok',false,'why','signin'); end if;
  if p_ok then update qc_chat_friends set ok = true where a = p_user and b = me;
  else delete from qc_chat_friends where (a = p_user and b = me) or (a = me and b = p_user); end if;
  return jsonb_build_object('ok',true);
end $$;

-- GM: hide a message, mute a player (minutes, 0 = unmute), read the refused log
create or replace function public.qc_chat_gm(p_act text, p_id bigint default null, p_user uuid default null, p_min int default 60) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok',false,'why','gm'); end if;
  if p_act = 'hide' then update qc_chat set hidden = true where id = p_id;
  elsif p_act = 'mute' then update qc_chat_users set muted_until = case when p_min > 0 then now() + make_interval(mins => p_min) end where user_id = p_user;
  elsif p_act = 'log' then return jsonb_build_object('ok',true,'log',coalesce((select jsonb_agg(l order by l.id desc) from (select * from qc_chat_log order by id desc limit 100) l),'[]'::jsonb));
  else return jsonb_build_object('ok',false,'why','act'); end if;
  return jsonb_build_object('ok',true);
end $$;

do $$ declare f text; begin
  foreach f in array array['qc_chat_me()','qc_chat_send(text,text,text)','qc_chat_since(text,bigint)','qc_chat_heads()','qc_chat_report(bigint,text)',
    'qc_chat_block(uuid,boolean)','qc_chat_friend(text)','qc_chat_friend_answer(uuid,boolean)','qc_chat_gm(text,bigint,uuid,int)','qc_chat_set_nick(text)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
revoke execute on function public.qc_chat_check(text) from public, anon;
grant execute on function public.qc_chat_check(text) to authenticated;
