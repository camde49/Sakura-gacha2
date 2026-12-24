-- Boutique du raid : boîtes d'équipement (t='box', limitées à "max" achats par semaine).
-- La pièce elle-même est générée côté client, comme pour la boutique du donjon. À garder synchrone avec CFG.shop (js/modes/raid.js).
update public.sg_config set v = v || '[{"id":"boxr","t":"box","ref":"R","price":20,"max":3},{"id":"boxe","t":"box","ref":"E","price":45,"max":2},{"id":"boxl","t":"box","ref":"L","price":100,"max":1}]'::jsonb
 where k='raid_shop' and not v @> '[{"id":"boxr"}]'::jsonb;

create or replace function public.sg_raid_buy(p_raid text, p_item text, p_q int default 0) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w public.sg_wallet; x jsonb; ws bigint:=public.sg_week_start(); rs jsonb; b jsonb; tk bigint; n bigint; units bigint; left_ bigint; cost bigint; g bigint:=0; grant_ jsonb; pr bigint; own_ jsonb;
begin if u is null then raise exception 'auth'; end if;
 select * into w from public.sg_wallet where user_id=u for update; if not found then return jsonb_build_object('ok',false,'e','nowallet'); end if;
 select e into x from public.sg_config c, jsonb_array_elements(c.v) e where c.k='raid_shop' and e->>'id'=p_item;
 if x is null or left(coalesce(p_raid,''),40)='' then return jsonb_build_object('ok',false,'e','item'); end if;
 rs:=case when (w.rsh->>'w')::bigint=ws then w.rsh else jsonb_build_object('w',ws,'b','{}'::jsonb) end; b:=rs->'b'; own_:=w.own;
 tk:=coalesce((w.rt->>p_raid)::bigint,0); pr:=(x->>'price')::bigint;
 if x->>'t'='skin' then
  if own_?('skin:'||(x->>'ref')) or tk<pr then return jsonb_build_object('ok',false,'e',case when tk<pr then 'poor' else 'owned' end,'w',public.sg_wjson(w)); end if;
  cost:=pr; own_:=own_||jsonb_build_object('skin:'||(x->>'ref'),1); grant_:=jsonb_build_object('t','skin','ref',x->>'ref');
 elsif x->>'t'='item' then
  if coalesce((b->>p_item)::int,0)>=1 or tk<pr then return jsonb_build_object('ok',false,'e',case when tk<pr then 'poor' else 'done' end,'w',public.sg_wjson(w)); end if;
  b:=b||jsonb_build_object(p_item,1); cost:=pr; grant_:=jsonb_build_object('t','item','ref',x->>'ref','n',1);
 elsif x->>'t'='box' then
  if coalesce((b->>p_item)::int,0)>=(x->>'max')::int or tk<pr then return jsonb_build_object('ok',false,'e',case when tk<pr then 'poor' else 'done' end,'w',public.sg_wjson(w)); end if;
  b:=b||jsonb_build_object(p_item,coalesce((b->>p_item)::int,0)+1); cost:=pr; grant_:=jsonb_build_object('t','box','ref',x->>'ref','n',1);
 else
  units:=round((x->>'cap')::numeric/(x->>'per')::numeric); left_:=units-coalesce((b->>p_item)::bigint,0);
  n:=case when coalesce(p_q,0)>0 then p_q else 1000000 end; n:=least(n,left_,tk/pr);
  if n<1 then return jsonb_build_object('ok',false,'e',case when left_<1 then 'cap' else 'poor' end,'w',public.sg_wjson(w)); end if;
  b:=b||jsonb_build_object(p_item,coalesce((b->>p_item)::bigint,0)+n); cost:=n*pr; g:=n*(x->>'per')::bigint;
  grant_:=jsonb_build_object('t',x->>'t','n',g);
 end if;
 update public.sg_wallet set rt=rt||jsonb_build_object(p_raid,tk-cost),rsh=jsonb_build_object('w',ws,'b',b),own=own_,
  d=d+case when x->>'t'='dia' then g else 0 end, em=em+case when x->>'t'='em' then g else 0 end, updated_at=now() where user_id=u returning * into w;
 insert into public.sg_ledger(user_id,src,d,em,rt,info) values(u,'raid_shop',case when x->>'t'='dia' then g else 0 end,case when x->>'t'='em' then g else 0 end,jsonb_build_object(p_raid,-cost),jsonb_build_object('item',p_item));
 return jsonb_build_object('ok',true,'grant',grant_,'w',public.sg_wjson(w)); end $$;
