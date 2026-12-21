-- Battle Pass : niveaux par quêtes (jour +1, semaine +3, une seule fois par période, heure de Paris) + ajout admin.
create table if not exists public.sg_bp_quest(
  user_id uuid not null references auth.users(id) on delete cascade,
  period text not null,
  created_at timestamptz not null default now(),
  primary key(user_id, period));
alter table public.sg_bp_quest enable row level security;

create or replace function public.bp_quest_reward(p_kind text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); per text; n int; t timestamp := now() at time zone 'Europe/Paris';
begin
  if uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if p_kind = 'd' then per := 'd' || to_char(t,'YYYY-MM-DD'); n := 1;
  elsif p_kind = 'w' then per := 'w' || to_char(t,'IYYY-IW'); n := 3;
  else raise exception 'bad_kind'; end if;
  insert into public.sg_bp_quest(user_id, period) values(uid, per) on conflict do nothing;
  if found then perform public.bp_add_level(uid, n); else n := 0; end if;
  return jsonb_build_object('added', n);
end $$;

create or replace function public.bp_admin_add(p_n int) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  perform public.bp_add_level(auth.uid(), least(greatest(p_n,0),50));
  return public.bp_get();
end $$;

revoke all on function public.bp_quest_reward(text), public.bp_admin_add(int) from public, anon;
grant execute on function public.bp_quest_reward(text), public.bp_admin_add(int) to authenticated;
