-- Appliqué sur la base le 2026-12-23.
create or replace function public.sg_load()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); st public.sg_state; doc jsonb; r record; mcol jsonb; msh jsonb; w public.sg_wallet; wj jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  select * into st from public.sg_state where user_id = u for update;
  if not found then return jsonb_build_object('ok', true, 'data', null); end if;
  doc := st.data; mcol := public.sg_o(doc->'col'); msh := public.sg_o(doc->'sh');
  for r in select c.n, greatest(c.qty - c.used, 0) as a, greatest(c.sh - c.used_sh, 0) as b from public.sg_cards c
           where c.user_id = u and (c.qty > c.used or c.sh > c.used_sh) and not exists(select 1 from public.sg_pool p where p.b = 4 and p.n = c.n) loop
    if r.a > 0 then mcol := mcol || jsonb_build_object(r.n, public.sg_i(mcol->r.n) + r.a); end if;
    if r.b > 0 then msh := msh || jsonb_build_object(r.n, public.sg_i(msh->r.n) + r.b); end if;
    update public.sg_cards as c set used = greatest(c.used, c.qty), used_sh = greatest(c.used_sh, c.sh) where c.user_id = u and c.n = r.n;
  end loop;
  doc := doc || jsonb_build_object('col', mcol, 'sh', msh);
  update public.sg_state set data = doc where user_id = u;
  select * into w from public.sg_wallet where user_id = u;
  if found then
    wj := public.sg_wjson(w);
    doc := doc || jsonb_build_object('d',w.d,'em',w.em,'rt',w.rt,'rsh',wj->'rsh','pity',w.pity,'ur',w.ur);
    doc := jsonb_set(doc, '{dj}', public.sg_o(doc->'dj') || jsonb_build_object('med', w.med), true);
  end if;
  return jsonb_build_object('ok', true, 'data', doc);
end $$;
