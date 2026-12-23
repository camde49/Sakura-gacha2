-- Passage côté serveur, étape 1 (fondations) : collection tenue par le serveur.
-- Purement additif : aucune table ni fonction existante n'est modifiée. Appliqué sur la base le 2026-12-23.
create table if not exists public.sg_cards(
  user_id uuid not null references auth.users(id) on delete cascade,
  n text not null,
  qty integer not null default 0 check (qty >= 0),
  sh integer not null default 0 check (sh >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, n));
alter table public.sg_cards enable row level security;
revoke all on public.sg_cards from anon, authenticated;
grant select on public.sg_cards to authenticated;
create policy sg_cards_select_own on public.sg_cards for select to authenticated using (auth.uid() = user_id);

create or replace function public.sg_summon2(p_n integer, p_bst integer, p_tp jsonb default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); res jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  res := public.sg_summon(p_n, p_bst, p_tp);
  if coalesce((res->>'ok')::boolean, false) then
    insert into public.sg_cards as c (user_id, n, qty, sh)
    select u, e->>'n', count(*)::int,
           case when p_bst = 4 then 0 else (count(*) filter (where (e->>'sh')::boolean))::int end
    from jsonb_array_elements(res->'cards') e group by e->>'n'
    on conflict (user_id, n) do update set qty = c.qty + excluded.qty, sh = c.sh + excluded.sh, updated_at = now();
  end if;
  return res;
end $$;
revoke all on function public.sg_summon2(integer, integer, jsonb) from public, anon;
grant execute on function public.sg_summon2(integer, integer, jsonb) to authenticated;
