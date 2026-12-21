-- Économie côté serveur — phase 1 (portefeuille, gacha, boutique du raid).
-- Tout passe par des fonctions SECURITY DEFINER ; les tables n'ont AUCUNE politique RLS => inaccessibles en direct au client.
-- Données de jeu (pool, taux, boutique du raid) : à garder synchrones avec le client (voir DEPENDENCIES.md).

create table if not exists public.sg_wallet(
  user_id uuid primary key references auth.users(id) on delete cascade,
  d bigint not null default 0 check (d>=0), em bigint not null default 0 check (em>=0), med bigint not null default 0 check (med>=0),
  rt jsonb not null default '{}', rsh jsonb not null default '{}', pity jsonb not null default '{}', ur jsonb not null default '{}',
  own jsonb not null default '{}', adopted_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.sg_ledger(
  id bigserial primary key, user_id uuid not null, at timestamptz not null default now(), src text not null,
  d bigint not null default 0, em bigint not null default 0, med bigint not null default 0, rt jsonb, info jsonb);
create index if not exists sg_ledger_user_at on public.sg_ledger(user_id, at desc);
create table if not exists public.sg_pool(n text not null, r text not null, b int not null, primary key(n,b));
create table if not exists public.sg_rates(r text primary key, w numeric not null);
create table if not exists public.sg_config(k text primary key, v jsonb not null);
alter table public.sg_wallet enable row level security;
alter table public.sg_ledger enable row level security;
alter table public.sg_pool enable row level security;
alter table public.sg_rates enable row level security;
alter table public.sg_config enable row level security;

insert into public.sg_pool(n,r,b) values
  ('Luna','N',0),
  ('Sena','N',0),
  ('Keith','N',0),
  ('Grenouille géante','N',0),
  ('Yunyun','SR',0),
  ('Mitsurugi','R',0),
  ('Beldia','R',0),
  ('Dust','R',0),
  ('Chris','SR',0),
  ('Eris','SR',0),
  ('Vanir','SSR',0),
  ('Darkness','SSR',0),
  ('Wiz','SSR',0),
  ('Aqua','UR',0),
  ('Satou Kazuma','UR',0),
  ('Megumin','LR',0),
  ('Wolbach','SEC',0),
  ('Scharf','N',1),
  ('Ehre','N',1),
  ('Richter','N',1),
  ('Laufen','N',1),
  ('Kanne','R',1),
  ('Lawine','R',1),
  ('Methode','R',1),
  ('Land','SR',1),
  ('Wirbel','SR',1),
  ('Denken','SR',1),
  ('Genau','SSR',1),
  ('Sense','SSR',1),
  ('Edel','SSR',1),
  ('Fern','UR',1),
  ('Ubel','UR',1),
  ('Frieren','LR',1),
  ('Serie','SEC',1),
  ('Mari Ishida','N',2),
  ('Minoru Hoshino','N',2),
  ('Atsushi Kumamoto','N',2),
  ('Hanekawa','N',2),
  ('Ippei Izawa','R',2),
  ('Kei','R',2),
  ('Akari Shimizu','R',2),
  ('Kenzo Tanaka','SR',2),
  ('Tatsumi Fushijima','SR',2),
  ('Min Byung-Gyu','SR',2),
  ('Ma Dongwook','SSR',2),
  ('Choi Jong-in','SSR',2),
  ('Baek Yoonho','SSR',2),
  ('Cha Hae-In','UR',2),
  ('Goto Ryuji','UR',2),
  ('Sung Jin Woo','LR',2),
  ('Beru','SEC',2),
  ('Dende','N',3),
  ('Nail','N',3),
  ('Cui','N',3),
  ('Dodoria','N',3),
  ('Zarbon','N',3),
  ('Bulma','N',3),
  ('Soldat de Freezer','N',3),
  ('Saibamen','N',3),
  ('Chaozu','N',3),
  ('Yajirobe','N',3),
  ('Fishbone','N',3),
  ('Haruno Sakura (PTS)','N',3),
  ('Ino Yamanaka','N',3),
  ('Tenten','N',3),
  ('Baggy le clown','N',3),
  ('Capitaine Kuro','N',3),
  ('Don Krieg','N',3),
  ('Wapol','N',3),
  ('Usopp (PTS)','N',3),
  ('Franky (PTS)','N',3),
  ('Chopper (PTS)','N',3),
  ('Nami (PTS)','N',3),
  ('Octy','N',3),
  ('Alvida','N',3),
  ('Naruto Uzumaki','UR',3),
  ('Sasuke Uchiha','LR',3),
  ('Byakuya Kuchiki','LR',3),
  ('Rob Lucci','LR',3),
  ('Freezer','LR',3),
  ('Hatsune Miku','SEC',3),
  ('Kasane Teto','SEC',3),
  ('Piccolo (Saga Namek)','SR',3),
  ('Jeice','SR',3),
  ('Burta','SR',3),
  ('Raditz','SR',3),
  ('Nappa','SR',3),
  ('Uryu Ishida (Soul Society)','SR',3),
  ('Ikkaku Madarame','SR',3),
  ('Menos Grande','SR',3),
  ('Shino Aburame','SR',3),
  ('Shikamaru Nara (PTS)','SR',3),
  ('Rock Lee (PTS)','SR',3),
  ('Neji Hyuga (PTS)','SR',3),
  ('Haku','SR',3),
  ('Zabuza Momochi','SR',3),
  ('Tayuya','SR',3),
  ('Smoker','SR',3),
  ('Mr.1','SR',3),
  ('Mr.2','SR',3),
  ('Blueno','SR',3),
  ('Kaku','SR',3),
  ('Sado Yasutora (Chad)','SR',3),
  ('Orihime Inoue','SR',3),
  ('Guldo','R',3),
  ('Recoome','R',3),
  ('Krillin','R',3),
  ('Gohan (Saga Namek)','R',3),
  ('Tien','R',3),
  ('Yamcha','R',3),
  ('Grand Fisher','R',3),
  ('Hinata Hyuga','R',3),
  ('Kiba Inuzuka (PTS)','R',3),
  ('Choji Akimichi (PTS)','R',3),
  ('Temari','R',3),
  ('Kankuro','R',3),
  ('Jirobo','R',3),
  ('Kabuto Yakushi','R',3),
  ('Ukon et Sakon','R',3),
  ('Kidomaru','R',3),
  ('Tashigi','R',3),
  ('Jabura','R',3),
  ('Mr.3','R',3),
  ('Arlong','R',3),
  ('Nico Robin (PTS)','R',3),
  ('Goku (Namek Saga)','UR',3),
  ('Vegeta (Namek Saga)','UR',3),
  ('Zoro (Enies Lobby)','UR',3),
  ('Sanji (Enies Lobby)','UR',3),
  ('Luffy (Enies Lobby)','UR',3),
  ('Ichigo (Soul Society)','UR',3),
  ('Zaraki Kenpachi','UR',3),
  ('Dracule Mihawk','SSR',3),
  ('Ginyu','SSR',3),
  ('Goku et Piccolo','SSR',3),
  ('Vegeta (Saiyan Saga)','SSR',3),
  ('Renji Abarai','SSR',3),
  ('Tosen Kaname','SSR',3),
  ('Komamura','SSR',3),
  ('Mayuri','SSR',3),
  ('Yoruichi','SSR',3),
  ('Kakashi','SSR',3),
  ('Gaara (PTS)','SSR',3),
  ('Spiegel','Special',1)
on conflict (n,b) do update set r=excluded.r;
insert into public.sg_rates(r,w) values ('N',54.4),('R',30),('SR',11),('SSR',3),('UR',1),('LR',0.5),('SEC',0.1),('Special',0) on conflict (r) do update set w=excluded.w;
insert into public.sg_config(k,v) values
 ('caps','{"d":100000,"em":50000,"med":5000,"rt":300,"adopt_d":5000000,"adopt_em":5000000,"adopt_med":100000,"adopt_rt":100000}'),
 ('raid_shop','[{"id":"skin","t":"skin","ref":"frieren-spiegel","price":150},{"id":"sense","t":"skin","ref":"sense-souvenir","price":60},{"id":"insigne","t":"item","ref":"insigne","price":80},{"id":"mimic","t":"item","ref":"mimic","price":40},{"id":"stille","t":"item","ref":"stille","price":40},{"id":"dia","t":"dia","per":450,"cap":4500,"price":1},{"id":"em","t":"em","per":200,"cap":2000,"price":1}]')
on conflict (k) do update set v=excluded.v;

-- Début de semaine de la boutique : mercredi 12 h, heure de Paris (ms epoch).
create or replace function public.sg_week_start() returns bigint language plpgsql stable set search_path=public as $$
declare l timestamp:=now() at time zone 'Europe/Paris'; d timestamp;
begin d:=date_trunc('day',l)+interval '12 hours';
 d:=d-(((extract(dow from d)::int+4)%7)*interval '1 day');
 if d>l then d:=d-interval '7 days'; end if;
 return (extract(epoch from (d at time zone 'Europe/Paris'))*1000)::bigint; end $$;

create or replace function public.sg_num(j jsonb, lo numeric, hi numeric) returns bigint language plpgsql immutable as $$
begin return floor(least(greatest(coalesce((j#>>'{}')::numeric,0),lo),hi)); exception when others then return 0; end $$;

create or replace function public.sg_wjson(w public.sg_wallet) returns jsonb language sql stable set search_path=public as $$
 select jsonb_build_object('d',w.d,'em',w.em,'med',w.med,'rt',w.rt,'pity',w.pity,'ur',w.ur,'own',w.own,
  'rsh',case when (w.rsh->>'w')::bigint=public.sg_week_start() then w.rsh else jsonb_build_object('w',public.sg_week_start(),'b','{}'::jsonb) end,
  'next',public.sg_week_start()+604800000) $$;

-- Synchronisation : crée le portefeuille à la première connexion (reprise plafonnée de la sauvegarde existante), puis renvoie l'état serveur.
create or replace function public.sg_wallet_sync(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w public.sg_wallet; cc jsonb; rtm jsonb:='{}'; kk text; vv jsonb; ws bigint:=public.sg_week_start(); rsm jsonb:='{}';
begin if u is null then raise exception 'auth'; end if;
 select * into w from public.sg_wallet where user_id=u for update;
 if not found then
  select cf.v into cc from public.sg_config cf where cf.k='caps';
  if jsonb_typeof(p->'rt')='object' then for kk,vv in select * from jsonb_each(p->'rt') loop rtm:=rtm||jsonb_build_object(left(kk,40),public.sg_num(vv,0,(cc->>'adopt_rt')::numeric)); end loop; end if;
  if jsonb_typeof(p->'rsh')='object' and public.sg_num(p->'rsh'->'w',0,1e15)=ws and jsonb_typeof(p->'rsh'->'b')='object' then rsm:=p->'rsh'; else rsm:=jsonb_build_object('w',ws,'b','{}'::jsonb); end if;
  insert into public.sg_wallet(user_id,d,em,med,rt,rsh,pity,ur) values(u,
   public.sg_num(p->'d',0,(cc->>'adopt_d')::numeric),public.sg_num(p->'em',0,(cc->>'adopt_em')::numeric),public.sg_num(p->'med',0,(cc->>'adopt_med')::numeric),
   rtm,rsm,case when jsonb_typeof(p->'pity')='object' then p->'pity' else '{}' end,case when jsonb_typeof(p->'ur')='object' then p->'ur' else '{}' end)
   returning * into w;
  insert into public.sg_ledger(user_id,src,d,em,med,info) values(u,'adopt',w.d,w.em,w.med,jsonb_build_object('claimed',p->'d'));
 end if;
 return public.sg_wjson(w); end $$;

-- Gains / dépenses « génériques » des autres modes : plafonnés par heure, jamais sous zéro. Les admins ne sont pas plafonnés.
create or replace function public.sg_apply(p jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w public.sg_wallet; cc jsonb; adm boolean:=false; dd bigint; de bigint; dm bigint; sd bigint; se bigint; sm bigint; srt jsonb:='{}'; rtm jsonb; kk text; vv jsonb; cur bigint; rem bigint; clip boolean:=false; aru jsonb:='{}'; sumrt bigint; hr bigint;
begin if u is null then raise exception 'auth'; end if;
 select * into w from public.sg_wallet where user_id=u for update; if not found then raise exception 'nowallet'; end if;
 begin adm:=coalesce(public.is_admin(),false); exception when others then adm:=false; end;
 select cf.v into cc from public.sg_config cf where cf.k='caps';
 dd:=public.sg_num(p->'d',-1e12,1e12); de:=public.sg_num(p->'em',-1e12,1e12); dm:=public.sg_num(p->'med',-1e12,1e12);
 select coalesce(sum(greatest(l.d,0)),0),coalesce(sum(greatest(l.em,0)),0),coalesce(sum(greatest(l.med,0)),0) into sd,se,sm from public.sg_ledger l where l.user_id=u and l.src='client' and l.at>now()-interval '1 hour';
 if not adm then
  if dd>0 and dd>(cc->>'d')::bigint-sd then dd:=greatest((cc->>'d')::bigint-sd,0); clip:=true; end if;
  if de>0 and de>(cc->>'em')::bigint-se then de:=greatest((cc->>'em')::bigint-se,0); clip:=true; end if;
  if dm>0 and dm>(cc->>'med')::bigint-sm then dm:=greatest((cc->>'med')::bigint-sm,0); clip:=true; end if;
 end if;
 rtm:=w.rt;
 if jsonb_typeof(p->'rt')='object' then
  select coalesce(sum(greatest((e.value)::bigint,0)),0) into hr from public.sg_ledger l, jsonb_each_text(coalesce(l.rt,'{}')) e(key,value) where l.user_id=u and l.src='client' and l.at>now()-interval '1 hour';
  for kk,vv in select * from jsonb_each(p->'rt') loop
   cur:=public.sg_num(vv,-1e9,1e9);
   if cur>0 and not adm then rem:=greatest((cc->>'rt')::bigint-hr,0); if cur>rem then cur:=rem; clip:=true; end if; hr:=hr+cur; end if;
   rtm:=rtm||jsonb_build_object(left(kk,40),greatest(coalesce((rtm->>left(kk,40))::bigint,0)+cur,0)); aru:=aru||jsonb_build_object(left(kk,40),cur);
  end loop; end if;
 update public.sg_wallet set d=greatest(d+dd,0),em=greatest(em+de,0),med=greatest(med+dm,0),rt=rtm,updated_at=now() where user_id=u returning * into w;
 insert into public.sg_ledger(user_id,src,d,em,med,rt,info) values(u,'client',dd,de,dm,aru,jsonb_build_object('tag',left(coalesce(p->>'src',''),40),'clip',clip));
 return public.sg_wjson(w)||jsonb_build_object('clip',clip); end $$;

-- Garanties du marché noir (état fourni par le client dans cette phase ; bornes vérifiées).
create or replace function public.sg_tp_clean(p jsonb) returns jsonb language plpgsql immutable as $$
declare o jsonb:='{}'; k text; m int; a jsonb;
begin if jsonb_typeof(p)<>'object' then return o; end if;
 foreach k in array array['lr','sec','sh'] loop a:=p->k; m:=case k when 'lr' then 750 when 'sec' then 2000 else 1000 end;
  if jsonb_typeof(a)='object' and public.sg_num(a->'max',0,1e9)=m then o:=o||jsonb_build_object(k,jsonb_build_object('n',public.sg_num(a->'n',0,m),'max',m)); end if; end loop;
 return o; end $$;

create or replace function public.sg_pick_r(p_min boolean, pit int, urc int) returns text language plpgsql volatile set search_path=public as $$
declare ks text[]; t numeric; k text; ww numeric;
begin
 -- Comme le moteur client : les garanties passent AVANT le tirage « minimum ».
 if urc>=199 then return 'UR'; end if;
 if pit>=49 then return case when random()<.1 then 'UR' else 'SSR' end; end if;
 ks:=case when p_min then array['SR','SSR','UR','LR','SEC'] else array['N','R','SR','SSR','UR','LR','SEC','Special'] end;
 select sum(w) into t from public.sg_rates where r=any(ks); t:=t*random();
 foreach k in array ks loop select w into ww from public.sg_rates where r=k; t:=t-ww; if t<=0 then return k; end if; end loop;
 return ks[1]; end $$;

create or replace function public.sg_summon(p_n int, p_bst int, p_tp jsonb default null) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w public.sg_wallet; cost int; i int; res jsonb:='[]'; rr text; need boolean; good boolean:=false; pit int; urc int; key text:=p_bst::text;
 tp jsonb; a jsonb; ord text[]:=array['N','R','SR','SSR','UR','LR','SEC','Special']; card text; sh boolean; bsh boolean; pools jsonb:='{}'; npity jsonb; nur jsonb; cr text; x text;
begin if u is null then raise exception 'auth'; end if;
 if p_n not in (1,10) then return jsonb_build_object('ok',false,'e','n'); end if;
 if not exists(select 1 from public.sg_pool where b=p_bst) then return jsonb_build_object('ok',false,'e','bst'); end if;
 cost:=case p_n when 1 then 50 else 450 end;
 select * into w from public.sg_wallet where user_id=u for update; if not found then return jsonb_build_object('ok',false,'e','nowallet'); end if;
 if w.d<cost then return jsonb_build_object('ok',false,'e','poor','w',public.sg_wjson(w)); end if;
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
 update public.sg_wallet set d=d-cost,pity=npity,ur=nur,updated_at=now() where user_id=u returning * into w;
 insert into public.sg_ledger(user_id,src,d,info) values(u,'summon',-cost,jsonb_build_object('n',p_n,'b',p_bst));
 return jsonb_build_object('ok',true,'cards',res,'tp',tp,'w',public.sg_wjson(w)); end $$;

create or replace function public.sg_raid_buy(p_raid text, p_item text, p_q int default 0) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); w public.sg_wallet; x jsonb; ws bigint:=public.sg_week_start(); rs jsonb; b jsonb; tk bigint; n bigint; units bigint; left_ bigint; cost bigint; g bigint:=0; grant_ jsonb; pr bigint;
begin if u is null then raise exception 'auth'; end if;
 select * into w from public.sg_wallet where user_id=u for update; if not found then return jsonb_build_object('ok',false,'e','nowallet'); end if;
 select e into x from public.sg_config c, jsonb_array_elements(c.v) e where c.k='raid_shop' and e->>'id'=p_item;
 if x is null or left(coalesce(p_raid,''),40)='' then return jsonb_build_object('ok',false,'e','item'); end if;
 rs:=case when (w.rsh->>'w')::bigint=ws then w.rsh else jsonb_build_object('w',ws,'b','{}'::jsonb) end; b:=rs->'b';
 tk:=coalesce((w.rt->>p_raid)::bigint,0); pr:=(x->>'price')::bigint;
 if x->>'t'='skin' then
  if w.own?('skin:'||(x->>'ref')) or tk<pr then return jsonb_build_object('ok',false,'e',case when tk<pr then 'poor' else 'owned' end,'w',public.sg_wjson(w)); end if;
  cost:=pr; w.own:=w.own||jsonb_build_object('skin:'||(x->>'ref'),1); grant_:=jsonb_build_object('t','skin','ref',x->>'ref');
 elsif x->>'t'='item' then
  if coalesce((b->>p_item)::int,0)>=1 or tk<pr then return jsonb_build_object('ok',false,'e',case when tk<pr then 'poor' else 'done' end,'w',public.sg_wjson(w)); end if;
  b:=b||jsonb_build_object(p_item,1); cost:=pr; grant_:=jsonb_build_object('t','item','ref',x->>'ref','n',1);
 else
  units:=round((x->>'cap')::numeric/(x->>'per')::numeric); left_:=units-coalesce((b->>p_item)::bigint,0);
  n:=case when coalesce(p_q,0)>0 then p_q else 1000000 end; n:=least(n,left_,tk/pr);
  if n<1 then return jsonb_build_object('ok',false,'e',case when left_<1 then 'cap' else 'poor' end,'w',public.sg_wjson(w)); end if;
  b:=b||jsonb_build_object(p_item,coalesce((b->>p_item)::bigint,0)+n); cost:=n*pr; g:=n*(x->>'per')::bigint;
  grant_:=jsonb_build_object('t',x->>'t','n',g);
 end if;
 update public.sg_wallet set rt=rt||jsonb_build_object(p_raid,tk-cost),rsh=jsonb_build_object('w',ws,'b',b),own=w.own,
  d=d+case when x->>'t'='dia' then g else 0 end, em=em+case when x->>'t'='em' then g else 0 end, updated_at=now() where user_id=u returning * into w;
 insert into public.sg_ledger(user_id,src,d,em,rt,info) values(u,'raid_shop',case when x->>'t'='dia' then g else 0 end,case when x->>'t'='em' then g else 0 end,jsonb_build_object(p_raid,-cost),jsonb_build_object('item',p_item));
 return jsonb_build_object('ok',true,'grant',grant_,'w',public.sg_wjson(w)); end $$;

-- La sauvegarde en ligne ne peut plus porter un solde : les champs protégés sont réécrits depuis le portefeuille serveur.
create or replace function public.sg_save_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare w public.sg_wallet; j jsonb; wj jsonb;
begin select * into w from public.sg_wallet where user_id=new.user_id; if not found then return new; end if;
 begin j:=new.data::jsonb; exception when others then return new; end;
 if jsonb_typeof(j)<>'object' then return new; end if;
 wj:=public.sg_wjson(w);
 j:=j||jsonb_build_object('d',w.d,'em',w.em,'rt',w.rt,'rsh',wj->'rsh','pity',w.pity,'ur',w.ur);
 j:=jsonb_set(j,'{dj}',coalesce(case when jsonb_typeof(j->'dj')='object' then j->'dj' end,'{}')||jsonb_build_object('med',w.med),true);
 new.data:=j::text; return new; end $$;
drop trigger if exists sg_save_guard on public.player_saves;
create trigger sg_save_guard before insert or update on public.player_saves for each row execute function public.sg_save_guard();

revoke all on function public.sg_wallet_sync(jsonb),public.sg_apply(jsonb),public.sg_summon(int,int,jsonb),public.sg_raid_buy(text,text,int) from public,anon;
grant execute on function public.sg_wallet_sync(jsonb),public.sg_apply(jsonb),public.sg_summon(int,int,jsonb),public.sg_raid_buy(text,text,int) to authenticated;
revoke all on function public.sg_save_guard(),public.sg_wjson(public.sg_wallet),public.sg_tp_clean(jsonb),public.sg_pick_r(boolean,int,int) from public,anon,authenticated;
