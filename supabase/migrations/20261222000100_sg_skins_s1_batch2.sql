-- Skins saison 1 : 20 skins de plus (booster b = 4) + la bannière se paie en émeraudes (75 / 750).
-- Les prix sont dans sg_config.summon_em : { "<indice du booster>": [prix du x1, prix du x10] } en 💚.
-- Les noms doivent rester IDENTIQUES à ceux de DEF dans js/items/skins-s1.js (« Personnage · Nom du skin »).
insert into public.sg_pool(n,r,b) values
  ('Aqua · Crise de Déesse','SSR',4),
  ('Aqua · Cri de la Déesse','SEC',4),
  ('Aqua · Lumière Divine','UR',4),
  ('Aqua · Danse Triomphale','LR',4),
  ('Megumin · Étincelles Explosives','UR',4),
  ('Megumin · Sorcière au Chat','SR',4),
  ('Megumin · Capuche des Neiges','R',4),
  ('Megumin · Moue Boudeuse','SSR',4),
  ('Megumin · Chapeau Écarlate','UR',4),
  ('Wolbach · Flammes Rouges','LR',4),
  ('Laufen · Gourmandise','N',4),
  ('Laufen · Robe Mauve','R',4),
  ('Ehre · Magie Hexagonale','R',4),
  ('Methode · Sourire Maternel','SR',4),
  ('Methode · Hache Blanche','R',4),
  ('Methode · Main sur la Canne','LR',4),
  ('Lawine · Portrait Manga','N',4),
  ('Kanne · Falaise au Crépuscule','SSR',4),
  ('Wirbel · Sourire en Coin','R',4),
  ('Edel · Robe Estivale','SR',4)
on conflict (n,b) do update set r=excluded.r;

insert into public.sg_config(k,v) values ('summon_em','{"4":[75,750]}')
on conflict (k) do update set v=excluded.v;

-- sg_summon : si le booster figure dans sg_config.summon_em, le tirage coûte des émeraudes au lieu des diamants.
create or replace function public.sg_summon(p_n integer, p_bst integer, p_tp jsonb default null::jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare u uuid:=auth.uid(); w public.sg_wallet; cost int; i int; res jsonb:='[]'; rr text; need boolean; good boolean:=false; pit int; urc int; key text:=p_bst::text;
 tp jsonb; ord text[]:=array['N','R','SR','SSR','UR','LR','SEC','Special']; card text; sh boolean; bsh boolean; npity jsonb; nur jsonb;
 ccfg jsonb; useem boolean:=false;
begin if u is null then raise exception 'auth'; end if;
 if p_n not in (1,10) then return jsonb_build_object('ok',false,'e','n'); end if;
 if not exists(select 1 from public.sg_pool where b=p_bst) then return jsonb_build_object('ok',false,'e','bst'); end if;
 cost:=case p_n when 1 then 50 else 450 end;
 select v into ccfg from public.sg_config where k='summon_em';
 if ccfg is not null and ccfg ? key then useem:=true; cost:=case p_n when 1 then (ccfg->key->>0)::int else (ccfg->key->>1)::int end; end if;
 select * into w from public.sg_wallet where user_id=u for update; if not found then return jsonb_build_object('ok',false,'e','nowallet'); end if;
 if (not useem and w.d<cost) or (useem and w.em<cost) then return jsonb_build_object('ok',false,'e','poor','w',public.sg_wjson(w)); end if;
 tp:=public.sg_tp_clean(p_tp); npity:=w.pity; nur:=w.ur;
 for i in 1..p_n loop
  need:=(p_n=10 and i=10 and not good);
  pit:=coalesce((npity->>key)::int,0); urc:=coalesce((nur->>key)::int,0); rr:=null;
  if tp?'sec' and (tp#>>'{sec,n}')::int>=(tp#>>'{sec,max}')::int-1 and exists(select 1 from public.sg_pool where b=p_bst and r='SEC') then rr:='SEC';
  elsif tp?'lr' and (tp#>>'{lr,n}')::int>=(tp#>>'{lr,max}')::int-1 and exists(select 1 from public.sg_pool where b=p_bst and r='LR') then rr:='LR';
  elsif tp?'sh' and (tp#>>'{sh,n}')::int>=(tp#>>'{sh,max}')::int-1 then
   rr:=public.sg_pick_r(need,pit,urc);
   if not (array_position(ord,rr)>=array_position(ord,'SSR') or not exists(select 1 from public.sg_pool where b=p_bst and r='SSR')) then rr:='SSR'; end if;
  else rr:=public.sg_pick_r(need,pit,urc); end if;
  npity:=jsonb_set(npity,array[key],to_jsonb(case when rr in('SSR','UR','LR','SEC') then 0 else pit+1 end),true);
  nur:=jsonb_set(nur,array[key],to_jsonb(case when rr in('UR','LR','SEC') then 0 else urc+1 end),true);
  select n into card from public.sg_pool where b=p_bst and r=rr order by random() limit 1;
  if card is null then select n,r into card,rr from public.sg_pool where b=p_bst order by random() limit 1; end if;
  bsh:=false;
  if tp?'lr' then if rr in('LR','SEC') then tp:=tp-'lr'; else tp:=jsonb_set(tp,'{lr,n}',to_jsonb((tp#>>'{lr,n}')::int+1)); end if; end if;
  if tp?'sec' then tp:=jsonb_set(tp,'{sec,n}',to_jsonb(case when rr='SEC' then 0 else (tp#>>'{sec,n}')::int+1 end)); end if;
  if tp?'sh' then tp:=jsonb_set(tp,'{sh,n}',to_jsonb((tp#>>'{sh,n}')::int+1)); if (tp#>>'{sh,n}')::int>=(tp#>>'{sh,max}')::int then bsh:=true; tp:=tp-'sh'; end if; end if;
  sh:=bsh or random()<.001;
  if rr not in('N','R') then good:=true; end if;
  res:=res||jsonb_build_array(jsonb_build_object('n',card,'r',rr,'sh',sh));
 end loop;
 update public.sg_wallet set d=d-case when useem then 0 else cost end, em=em-case when useem then cost else 0 end, pity=npity,ur=nur,updated_at=now() where user_id=u returning * into w;
 insert into public.sg_ledger(user_id,src,d,em,info) values(u,'summon',-case when useem then 0 else cost end,-case when useem then cost else 0 end,jsonb_build_object('n',p_n,'b',p_bst));
 return jsonb_build_object('ok',true,'cards',res,'tp',tp,'w',public.sg_wjson(w)); end $function$;
