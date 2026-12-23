-- Appliqué sur la base le 2026-12-23.
alter table public.sg_cards add column if not exists used integer not null default 0, add column if not exists used_sh integer not null default 0;

create table if not exists public.sg_state(
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  usage jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now());
alter table public.sg_state enable row level security;
revoke all on public.sg_state from anon, authenticated;

create or replace function public.sg_i(j jsonb) returns bigint language sql immutable set search_path to '' as $$
  select case when jsonb_typeof(j)='number' then greatest(least(floor((j#>>'{}')::numeric), 1000000000000), 0)::bigint else 0 end $$;
create or replace function public.sg_o(j jsonb) returns jsonb language sql immutable set search_path to '' as $$
  select case when jsonb_typeof(j)='object' then j else '{}'::jsonb end $$;

create or replace function public.sg_xp(d jsonb) returns bigint language sql immutable set search_path to 'public' as $$
  select (coalesce((select sum(public.sg_i(d->'q'->'st'->k) * x) from (values
      ('summon',4),('summon10',10),('newcard',2),('srplus',3),('ssrplus',12),('urplus',25),('lrplus',60),('sec',200),('shiny',100),
      ('battle',6),('win',20),('flawless',12),('tfloor',25),('boss',80),('dqdone',30),('dailyall',50),('wqdone',120)) v(k,x)),0)
    + 60 * (select count(*) from jsonb_object_keys(public.sg_o(d->'q'->'ach'))))::bigint $$;
create or replace function public.sg_level(x bigint) returns integer language plpgsql immutable set search_path to '' as $$
declare lv int := 1; rest bigint := greatest(x,0);
begin while lv < 100 and rest >= 100 + 25*lv loop rest := rest - (100 + 25*lv); lv := lv + 1; end loop; return lv; end $$;

create or replace function public.sg_save(p_data jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); st public.sg_state; w public.sg_wallet; wj jsonb; old jsonb; d jsonb; us jsonb; adm boolean := false;
  hr bigint := floor(extract(epoch from now())/3600); clip boolean := false; k text; o bigint; v bigint; inc bigint; take bigint; grant_ bigint; cr bigint;
  uc bigint; ush bigint; uit bigint; ucu bigint; usk bigint; uxp bigint; m jsonb; res jsonb; dx bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 600000 then return jsonb_build_object('ok', false, 'e', 'data'); end if;
  begin adm := coalesce(public.is_admin(), false); exception when others then adm := false; end;
  insert into public.sg_state(user_id) values (u) on conflict (user_id) do nothing;
  select * into st from public.sg_state where user_id = u for update;
  old := st.data; d := p_data; us := st.usage;
  if coalesce((us->>'h')::bigint, 0) <> hr then us := jsonb_build_object('h', hr); end if;
  uc := coalesce((us->>'col')::bigint,0); ush := coalesce((us->>'sh')::bigint,0); uit := coalesce((us->>'it')::bigint,0);
  ucu := coalesce((us->>'cus')::bigint,0); usk := coalesce((us->>'sk')::bigint,0); uxp := coalesce((us->>'xp')::bigint,0);

  -- cartes : une hausse consomme d'abord les cartes données par le serveur, puis le quota horaire du client
  res := '{}';
  for k, m in select * from jsonb_each(public.sg_o(d->'col')) loop
    o := public.sg_i(old->'col'->k); v := public.sg_i(m);
    if v > o then
      inc := v - o; select qty - used into cr from public.sg_cards where user_id=u and n=k; take := least(inc, greatest(coalesce(cr,0),0));
      if take > 0 then update public.sg_cards set used = used + take where user_id=u and n=k; end if;
      grant_ := inc - take; if not adm then grant_ := least(grant_, greatest(30 - uc, 0)); end if;
      uc := uc + grant_; if o + take + grant_ < v then clip := true; end if; v := o + take + grant_;
    end if;
    if v > 0 then res := res || jsonb_build_object(k, v); end if;
  end loop;
  d := jsonb_set(d, '{col}', res, true);

  res := '{}';
  for k, m in select * from jsonb_each(public.sg_o(d->'sh')) loop
    o := public.sg_i(old->'sh'->k); v := public.sg_i(m);
    if v > o then
      inc := v - o; select sh - used_sh into cr from public.sg_cards where user_id=u and n=k; take := least(inc, greatest(coalesce(cr,0),0));
      if take > 0 then update public.sg_cards set used_sh = used_sh + take where user_id=u and n=k; end if;
      grant_ := inc - take; if not adm then grant_ := least(grant_, greatest(5 - ush, 0)); end if;
      ush := ush + grant_; if o + take + grant_ < v then clip := true; end if; v := o + take + grant_;
    end if;
    if v > 0 then res := res || jsonb_build_object(k, v); end if;
  end loop;
  d := jsonb_set(d, '{sh}', res, true);

  -- objets : quota sur le nombre d'unités gagnées
  res := '{}';
  for k, m in select * from jsonb_each(public.sg_o(d->'it')) loop
    o := public.sg_i(old->'it'->k); v := public.sg_i(m);
    if v > o then grant_ := v - o; if not adm then grant_ := least(grant_, greatest(100 - uit, 0)); end if;
      uit := uit + grant_; if o + grant_ < v then clip := true; end if; v := o + grant_; end if;
    res := res || jsonb_build_object(k, v);
  end loop;
  d := jsonb_set(d, '{it}', res, true);

  -- icônes / bannières et skins : quota sur les NOUVEAUX débloqués
  res := '{}';
  for k, m in select * from jsonb_each(public.sg_o(d->'cus')) loop
    if not adm and public.sg_i(old->'cus'->k) = 0 and public.sg_i(m) > 0 then
      if ucu >= 20 then clip := true; continue; end if; ucu := ucu + 1; end if;
    res := res || jsonb_build_object(k, m);
  end loop;
  d := jsonb_set(d, '{cus}', res, true);
  res := '{}';
  for k, m in select * from jsonb_each(public.sg_o(d->'sk')) loop
    if not adm and public.sg_i(old->'sk'->k) = 0 and public.sg_i(m) > 0 then
      if usk >= 80 then clip := true; continue; end if; usk := usk + 1; end if;
    res := res || jsonb_build_object(k, m);
  end loop;
  d := jsonb_set(d, '{sk}', res, true);

  -- XP (donc niveau) : gain maximal par heure
  dx := public.sg_xp(d) - public.sg_xp(old);
  if dx > 0 then
    if not adm and uxp + dx > 20000 then clip := true; d := jsonb_set(d, '{q}', public.sg_o(old->'q'), true); else uxp := uxp + dx; end if;
  end if;

  -- portefeuille : toujours celui du serveur
  select * into w from public.sg_wallet where user_id = u;
  if found then
    wj := public.sg_wjson(w);
    d := d || jsonb_build_object('d',w.d,'em',w.em,'rt',w.rt,'rsh',wj->'rsh','pity',w.pity,'ur',w.ur);
    d := jsonb_set(d, '{dj}', public.sg_o(d->'dj') || jsonb_build_object('med', w.med), true);
  end if;

  us := us || jsonb_build_object('col',uc,'sh',ush,'it',uit,'cus',ucu,'sk',usk,'xp',uxp);
  update public.sg_state set data = d, usage = us, updated_at = now() where user_id = u;
  return jsonb_build_object('ok', true, 'clip', clip);
end $$;

-- Chargement : la sauvegarde du serveur, complétée par les cartes données par le serveur et pas encore enregistrées.
create or replace function public.sg_load()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); st public.sg_state; d jsonb; r record; col jsonb; sh jsonb; w public.sg_wallet; wj jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  select * into st from public.sg_state where user_id = u for update;
  if not found then return jsonb_build_object('ok', true, 'data', null); end if;
  d := st.data; col := public.sg_o(d->'col'); sh := public.sg_o(d->'sh');
  for r in select c.n, greatest(c.qty - c.used, 0) as a, greatest(c.sh - c.used_sh, 0) as b from public.sg_cards c
           where c.user_id = u and (c.qty > c.used or c.sh > c.used_sh) and not exists(select 1 from public.sg_pool p where p.b = 4 and p.n = c.n) loop
    if r.a > 0 then col := col || jsonb_build_object(r.n, public.sg_i(col->r.n) + r.a); end if;
    if r.b > 0 then sh := sh || jsonb_build_object(r.n, public.sg_i(sh->r.n) + r.b); end if;
    update public.sg_cards set used = greatest(used, qty), used_sh = greatest(used_sh, sh) where user_id = u and n = r.n;
  end loop;
  d := d || jsonb_build_object('col', col, 'sh', sh);
  update public.sg_state set data = d where user_id = u;
  select * into w from public.sg_wallet where user_id = u;
  if found then
    wj := public.sg_wjson(w);
    d := d || jsonb_build_object('d',w.d,'em',w.em,'rt',w.rt,'rsh',wj->'rsh','pity',w.pity,'ur',w.ur);
    d := jsonb_set(d, '{dj}', public.sg_o(d->'dj') || jsonb_build_object('med', w.med), true);
  end if;
  return jsonb_build_object('ok', true, 'data', d);
end $$;

-- Profil public : pour les comptes tenus par le serveur, niveau et XP viennent du serveur (les autres comptes ne changent pas).
create or replace function public.sg_profile_server_level() returns trigger language plpgsql security definer set search_path to 'public' as $$
declare x bigint;
begin
  select public.sg_xp(data) into x from public.sg_state where user_id = new.user_id;
  if found then new.xp := x; new.level := public.sg_level(x); end if;
  return new;
end $$;
drop trigger if exists sg_profile_server_level on public.sg_profiles;
create trigger sg_profile_server_level before insert or update on public.sg_profiles for each row execute function public.sg_profile_server_level();

revoke all on function public.sg_save(jsonb), public.sg_load(), public.sg_profile_server_level() from public, anon;
grant execute on function public.sg_save(jsonb), public.sg_load() to authenticated;
