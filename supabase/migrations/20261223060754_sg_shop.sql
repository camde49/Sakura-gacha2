-- Boutique de cartes tenue par le serveur (offres, prix, achat unique). Additif.
-- Appliqué sur la base le 2026-12-23.
create table if not exists public.sg_shop_cards(n text primary key, r text not null check (r in ('R','SR','SSR','UR')));
insert into public.sg_shop_cards(n,r) values
('Yunyun','SR'),
('Mitsurugi','R'),
('Beldia','R'),
('Dust','R'),
('Chris','SR'),
('Eris','SR'),
('Vanir','SSR'),
('Darkness','SSR'),
('Wiz','SSR'),
('Aqua','UR'),
('Satou Kazuma','UR'),
('Kanne','R'),
('Lawine','R'),
('Methode','R'),
('Land','SR'),
('Wirbel','SR'),
('Denken','SR'),
('Genau','SSR'),
('Sense','SSR'),
('Edel','SSR'),
('Fern','UR'),
('Ubel','UR'),
('Ippei Izawa','R'),
('Kei','R'),
('Akari Shimizu','R'),
('Kenzo Tanaka','SR'),
('Tatsumi Fushijima','SR'),
('Min Byung-Gyu','SR'),
('Ma Dongwook','SSR'),
('Choi Jong-in','SSR'),
('Baek Yoonho','SSR'),
('Cha Hae-In','UR'),
('Goto Ryuji','UR'),
('Naruto Uzumaki','UR'),
('Piccolo (Saga Namek)','SR'),
('Jeice','SR'),
('Burta','SR'),
('Raditz','SR'),
('Nappa','SR'),
('Uryu Ishida (Soul Society)','SR'),
('Ikkaku Madarame','SR'),
('Menos Grande','SR'),
('Shino Aburame','SR'),
('Shikamaru Nara (PTS)','SR'),
('Rock Lee (PTS)','SR'),
('Neji Hyuga (PTS)','SR'),
('Haku','SR'),
('Zabuza Momochi','SR'),
('Tayuya','SR'),
('Smoker','SR'),
('Mr.1','SR'),
('Mr.2','SR'),
('Blueno','SR'),
('Kaku','SR'),
('Sado Yasutora (Chad)','SR'),
('Orihime Inoue','SR'),
('Guldo','R'),
('Recoome','R'),
('Krillin','R'),
('Gohan (Saga Namek)','R'),
('Tien','R'),
('Yamcha','R'),
('Grand Fisher','R'),
('Hinata Hyuga','R'),
('Kiba Inuzuka (PTS)','R'),
('Choji Akimichi (PTS)','R'),
('Temari','R'),
('Kankuro','R'),
('Jirobo','R'),
('Kabuto Yakushi','R'),
('Ukon et Sakon','R'),
('Kidomaru','R'),
('Tashigi','R'),
('Jabura','R'),
('Mr.3','R'),
('Arlong','R'),
('Nico Robin (PTS)','R'),
('Goku (Namek Saga)','UR'),
('Vegeta (Namek Saga)','UR'),
('Zoro (Enies Lobby)','UR'),
('Sanji (Enies Lobby)','UR'),
('Luffy (Enies Lobby)','UR'),
('Ichigo (Soul Society)','UR'),
('Zaraki Kenpachi','UR'),
('Dracule Mihawk','SSR'),
('Ginyu','SSR'),
('Goku et Piccolo','SSR'),
('Vegeta (Saiyan Saga)','SSR'),
('Renji Abarai','SSR'),
('Tosen Kaname','SSR'),
('Komamura','SSR'),
('Mayuri','SSR'),
('Yoruichi','SSR'),
('Kakashi','SSR'),
('Gaara (PTS)','SSR')
on conflict (n) do update set r=excluded.r;
create table if not exists public.sg_shop_buys(
  user_id uuid not null references auth.users(id) on delete cascade,
  slot bigint not null, i integer not null, n text not null, at timestamptz not null default now(),
  primary key (user_id, slot, i));
alter table public.sg_shop_cards enable row level security;
alter table public.sg_shop_buys enable row level security;
revoke all on public.sg_shop_cards, public.sg_shop_buys from anon, authenticated;

-- Offres du créneau de 12 h : 1 UR, 1 SSR, 2 SR, 3 R, propres à chaque joueur et stables pendant le créneau.
create or replace function public.sg_shop_offers(u uuid, p_slot bigint)
returns table(i integer, n text, r text, price integer) language sql stable security definer set search_path to 'public' as $$
  with k as (
    select c.n, c.r, row_number() over (partition by c.r order by md5(u::text || p_slot::text || c.n)) as rk
    from public.sg_shop_cards c),
  s as (
    select n, r, rk from k where (r='UR' and rk<=1) or (r='SSR' and rk<=1) or (r='SR' and rk<=2) or (r='R' and rk<=3))
  select (row_number() over (order by array_position(array['UR','SSR','SR','R'], r), rk) - 1)::int,
         n, r, case r when 'UR' then 600 when 'SSR' then 160 when 'SR' then 40 else 12 end
  from s order by 1
$$;
revoke all on function public.sg_shop_offers(uuid, bigint) from public, anon, authenticated;

create or replace function public.sg_shop()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); sl bigint := floor(extract(epoch from now()) / 43200);
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object('ok', true, 'slot', sl, 'cards', (
    select jsonb_agg(jsonb_build_object('i', o.i, 'n', o.n, 'r', o.r, 'p', o.price,
             'b', exists(select 1 from public.sg_shop_buys b where b.user_id=u and b.slot=sl and b.i=o.i)) order by o.i)
    from public.sg_shop_offers(u, sl) o));
end $$;

create or replace function public.sg_shop_buy(p_slot bigint, p_i integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); sl bigint := floor(extract(epoch from now()) / 43200); o record; w public.sg_wallet;
begin
  if u is null then raise exception 'auth'; end if;
  if p_slot is distinct from sl then return jsonb_build_object('ok', false, 'e', 'slot'); end if;
  select * into o from public.sg_shop_offers(u, sl) x where x.i = p_i;
  if not found then return jsonb_build_object('ok', false, 'e', 'offer'); end if;
  select * into w from public.sg_wallet where user_id = u for update;
  if not found then return jsonb_build_object('ok', false, 'e', 'nowallet'); end if;
  if exists(select 1 from public.sg_shop_buys b where b.user_id=u and b.slot=sl and b.i=p_i) then return jsonb_build_object('ok', false, 'e', 'bought'); end if;
  if w.em < o.price then return jsonb_build_object('ok', false, 'e', 'poor', 'w', public.sg_wjson(w)); end if;
  insert into public.sg_shop_buys(user_id, slot, i, n) values (u, sl, p_i, o.n);
  update public.sg_wallet set em = em - o.price, updated_at = now() where user_id = u returning * into w;
  insert into public.sg_cards as c (user_id, n, qty) values (u, o.n, 1)
    on conflict (user_id, n) do update set qty = c.qty + 1, updated_at = now();
  insert into public.sg_ledger(user_id, src, d, em, info) values (u, 'shop', 0, -o.price, jsonb_build_object('n', o.n));
  return jsonb_build_object('ok', true, 'n', o.n, 'w', public.sg_wjson(w));
end $$;
revoke all on function public.sg_shop(), public.sg_shop_buy(bigint, integer) from public, anon;
grant execute on function public.sg_shop(), public.sg_shop_buy(bigint, integer) to authenticated;
