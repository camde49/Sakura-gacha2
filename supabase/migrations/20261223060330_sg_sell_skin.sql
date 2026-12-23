-- Vente des doublons de skins validée et payée par le serveur. Additif. Appliqué sur la base le 2026-12-23.
create or replace function public.sg_sell_skin(p_name text, p_qty integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c public.sg_cards; w public.sg_wallet; rar text; price int; gain bigint;
begin
  if u is null then raise exception 'auth'; end if;
  if p_qty is null or p_qty < 1 then return jsonb_build_object('ok', false, 'e', 'qty'); end if;
  select r into rar from public.sg_pool where b = 4 and n = p_name;
  price := case rar when 'N' then 15 when 'R' then 30 when 'SR' then 75 when 'SSR' then 200 when 'UR' then 500 when 'LR' then 1200 when 'SEC' then 2500 end;
  if price is null then return jsonb_build_object('ok', false, 'e', 'skin'); end if;
  select * into c from public.sg_cards where user_id = u and n = p_name for update;
  if not found or c.qty - p_qty < 1 then return jsonb_build_object('ok', false, 'e', 'qty'); end if;
  select * into w from public.sg_wallet where user_id = u for update;
  if not found then return jsonb_build_object('ok', false, 'e', 'nowallet'); end if;
  gain := price::bigint * p_qty;
  update public.sg_cards set qty = qty - p_qty, updated_at = now() where user_id = u and n = p_name returning * into c;
  update public.sg_wallet set em = em + gain, updated_at = now() where user_id = u returning * into w;
  insert into public.sg_ledger(user_id, src, d, em, info) values (u, 'sell', 0, gain, jsonb_build_object('n', p_name, 'q', p_qty));
  return jsonb_build_object('ok', true, 'gain', gain, 'qty', c.qty, 'w', public.sg_wjson(w));
end $$;
revoke all on function public.sg_sell_skin(text, integer) from public, anon;
grant execute on function public.sg_sell_skin(text, integer) to authenticated;
