-- 1. Sauvegarde serveur pour tous : reprise complète des sauvegardes déjà sur les téléphones (comptes existants, 7 jours).
alter function public.sg_save(jsonb) rename to sg_save_checked;
revoke all on function public.sg_save_checked(jsonb) from public, anon, authenticated;

create or replace function public.sg_rich(d jsonb) returns bigint language sql immutable set search_path to 'public' as $$
  select coalesce((select sum(public.sg_i(value)) from jsonb_each(public.sg_o(d->'col'))),0)::bigint
       + (select count(*) from jsonb_object_keys(public.sg_o(d->'sk'))) $$;

create or replace function public.sg_save(p_data jsonb, p_first boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); cur jsonb; has boolean; legacy boolean; doc jsonb; w public.sg_wallet; wj jsonb;
  cutoff constant timestamptz := '2026-12-23 12:00:00+00';
begin
  if u is null then raise exception 'auth'; end if;
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 600000 then return jsonb_build_object('ok', false, 'e', 'data'); end if;
  select data into cur from public.sg_state where user_id = u for update; has := found;
  legacy := now() < cutoff + interval '7 days' and exists(select 1 from auth.users a where a.id = u and a.created_at < cutoff);
  if legacy and (p_first or not has) then
    if public.sg_rich(p_data) > public.sg_rich(coalesce(cur, '{}'::jsonb)) then
      doc := p_data;
      select * into w from public.sg_wallet where user_id = u;
      if found then
        wj := public.sg_wjson(w);
        doc := doc || jsonb_build_object('d',w.d,'em',w.em,'rt',w.rt,'rsh',wj->'rsh','pity',w.pity,'ur',w.ur);
        doc := jsonb_set(doc, '{dj}', public.sg_o(doc->'dj') || jsonb_build_object('med', w.med), true);
      end if;
      insert into public.sg_state(user_id, data) values (u, doc) on conflict (user_id) do update set data = excluded.data, updated_at = now();
      update public.sg_cards set used = qty, used_sh = sh where user_id = u;
      return jsonb_build_object('ok', true, 'adopted', true);
    end if;
    if has then return jsonb_build_object('ok', true, 'ignored', true); end if;
    return jsonb_build_object('ok', true, 'ignored', true);   -- sauvegarde vide : on attend celle qui contient la progression
  end if;
  if p_first and has then return jsonb_build_object('ok', true, 'ignored', true); end if;
  return public.sg_save_checked(p_data);
end $$;
revoke all on function public.sg_save(jsonb, boolean), public.sg_rich(jsonb) from public, anon;
grant execute on function public.sg_save(jsonb, boolean) to authenticated;

-- sg_load indique aussi la date de la version serveur
alter function public.sg_load() rename to sg_load_data;
revoke all on function public.sg_load_data() from public, anon, authenticated;
create or replace function public.sg_load() returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare r jsonb; t timestamptz;
begin
  select updated_at into t from public.sg_state where user_id = auth.uid();
  r := public.sg_load_data();
  return r || jsonb_build_object('at', floor(extract(epoch from t) * 1000));
end $$;
revoke all on function public.sg_load() from public, anon;
grant execute on function public.sg_load() to authenticated;

-- 2. Dernière activité
create table if not exists public.sg_seen(user_id uuid primary key references auth.users(id) on delete cascade, at timestamptz not null default now());
alter table public.sg_seen enable row level security;
revoke all on public.sg_seen from anon, authenticated;
create or replace function public.sg_ping() returns void language sql security definer set search_path to 'public' as $$
  insert into public.sg_seen(user_id, at) select auth.uid(), now() where auth.uid() is not null
  on conflict (user_id) do update set at = now() $$;
revoke all on function public.sg_ping() from public, anon;
grant execute on function public.sg_ping() to authenticated;

-- 3. Grade propriétaire, au-dessus des admins
alter table public.admins add column if not exists owner boolean not null default false;
update public.admins a set owner = true from auth.users u
 where u.id = a.user_id and u.id::text like '16127741-%' and u.raw_user_meta_data->>'pseudo' = 'Camde49';
create unique index if not exists admins_one_owner on public.admins (owner) where owner;

create or replace function public.admin_delete_player(target uuid) returns void language plpgsql security definer set search_path to '' as $$
declare me_owner boolean;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if target = (select auth.uid()) then raise exception 'cannot delete yourself' using errcode = '22023'; end if;
  select coalesce((select owner from public.admins where user_id = (select auth.uid())), false) into me_owner;
  if exists (select 1 from public.admins where user_id = target and owner) then raise exception 'forbidden' using errcode = '42501'; end if;
  if exists (select 1 from public.admins where user_id = target) and not me_owner then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from auth.users where id = target;
end $$;

drop function public.admin_list_players();
create function public.admin_list_players()
returns table(user_id uuid, pseudo text, created_at timestamptz, updated_at timestamptz, save_size integer, is_admin boolean, is_owner boolean, last_seen timestamptz, can_delete boolean)
language plpgsql stable security definer set search_path to '' as $$
declare me_owner boolean;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  select coalesce((select a.owner from public.admins a where a.user_id = (select auth.uid())), false) into me_owner;
  return query
    select u.id,
           coalesce(u.raw_user_meta_data->>'pseudo', '?'),
           u.created_at,
           t.updated_at,
           coalesce(pg_column_size(t.data), 0),
           a.user_id is not null,
           coalesce(a.owner, false),
           greatest(u.last_sign_in_at, t.updated_at, s.at, p.updated_at, (select max(l.at) from public.sg_ledger l where l.user_id = u.id)),
           u.id <> (select auth.uid()) and not coalesce(a.owner, false) and (a.user_id is null or me_owner)
    from auth.users u
    left join public.sg_state t on t.user_id = u.id
    left join public.sg_seen s on s.user_id = u.id
    left join public.sg_profiles p on p.user_id = u.id
    left join public.admins a on a.user_id = u.id
    order by 8 desc nulls last;
end $$;
revoke all on function public.admin_list_players() from public, anon;
grant execute on function public.admin_list_players() to authenticated;
