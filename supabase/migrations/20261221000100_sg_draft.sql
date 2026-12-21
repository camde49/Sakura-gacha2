-- Mode Draft : autorité côté serveur (preban → sélection → ban → équipes finales).
-- Même convention que l'économie : table sans politique RLS (inaccessible en direct), tout passe par des fonctions SECURITY DEFINER
-- réservées aux comptes connectés. Le client (js/modes/draft.js) n'envoie que des intentions ; le serveur valide tour, phase,
-- doublons, preban, ANTI-BAN, délais et déconnexions. Règles miroir de js/modes/draft-core.js (testées par scripts/test-draft.cjs).
-- ⚠️ La collection de chaque joueur est DÉCLARÉE par son client (le serveur ne stocke pas les cartes possédées) : le serveur garantit
--    que le draft est cohérent, pas que les cartes déclarées existent réellement dans la sauvegarde du joueur.
-- Pas de classement, pas d'ELO, pas de récompense : le Draft est indépendant du futur Ranked.

create table if not exists public.sg_drafts(
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  p1 uuid not null references auth.users(id) on delete cascade,
  p2 uuid references auth.users(id) on delete cascade,
  n1 text not null, n2 text, i1 text, i2 text,
  pool1 jsonb not null,
  status text not null default 'waiting' check (status in ('waiting','active','done','cancelled')),
  reason text,
  state jsonb,
  rev int not null default 0,
  deadline timestamptz,
  seen1 timestamptz not null default now(), seen2 timestamptz,
  miss1 int not null default 0, miss2 int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists sg_drafts_p1 on public.sg_drafts(p1, status);
create index if not exists sg_drafts_p2 on public.sg_drafts(p2, status);
alter table public.sg_drafts enable row level security;

-- ---------- Règles (état = jsonb, mêmes clés que draft-core.js) ----------
create or replace function public.sg_draft_secs(ph text) returns int language sql immutable as $$
 select case ph when 'preban' then 45 when 'select' then 40 when 'ban' then 30 else 0 end $$;

create or replace function public.sg_draft_clean_pool(j jsonb) returns jsonb language plpgsql immutable set search_path=public as $$
declare r jsonb;
begin
 if j is null or jsonb_typeof(j)<>'array' or jsonb_array_length(j)>1000 then raise exception 'pool'; end if;
 select coalesce(jsonb_agg(x order by o),'[]'::jsonb) into r from (
  select left(btrim(v),60) as x, min(ord) as o from jsonb_array_elements_text(j) with ordinality t(v,ord) where btrim(v)<>'' group by 1) q;
 if jsonb_array_length(r)<6 or jsonb_array_length(r)>400 then raise exception 'pool'; end if;
 return r; end $$;

create or replace function public.sg_draft_init(a jsonb, b jsonb) returns jsonb language sql immutable as $$
 select jsonb_build_object('phase','preban','pool',jsonb_build_object('1',a,'2',b),'pre',jsonb_build_object('1',null,'2',null),
  'picks',jsonb_build_object('1','[]'::jsonb,'2','[]'::jsonb),'ban',jsonb_build_object('1',null,'2',null),'si',0,'left',1,'turn',null) $$;

-- Cartes que p peut encore sélectionner : sa collection, sans le preban adverse ni ses propres picks
create or replace function public.sg_draft_avail(s jsonb, p int) returns jsonb language sql immutable as $$
 select coalesce(jsonb_agg(x order by ord),'[]'::jsonb)
 from jsonb_array_elements_text(s->'pool'->(p::text)) with ordinality t(x,ord)
 where x is distinct from (s#>>array['pre',(3-p)::text]) and not ((s->'picks'->(p::text)) ? x) $$;

create or replace function public.sg_draft_apply(s0 jsonb, p int, a jsonb) returns jsonb language plpgsql immutable set search_path=public as $$
declare s jsonb:=s0; ph text:=s0->>'phase'; t text:=a->>'t'; c text:=a->>'card'; o int:=3-p; ps text:=p::text; os text:=(3-p)::text;
 seqp int[]:=array[1,2,1,2,1,2]; seqn int[]:=array[1,2,2,2,2,1]; n int; si int;
begin
 if p not in (1,2) then raise exception 'player'; end if;
 if c is null or c='' then raise exception 'card'; end if;
 if ph='preban' then
  if t is distinct from 'preban' then raise exception 'phase'; end if;
  if jsonb_typeof(s#>array['pre',ps])<>'null' then raise exception 'already'; end if;
  if not ((s->'pool'->os) ? c) then raise exception 'unavailable'; end if;
  s:=jsonb_set(s,array['pre',ps],to_jsonb(c));
  if jsonb_typeof(s#>array['pre',os])<>'null' then
   s:=s||jsonb_build_object('phase','select','si',0,'left',seqn[1],'turn',seqp[1]); end if;
  return s;
 elsif ph='select' then
  if t is distinct from 'pick' then raise exception 'phase'; end if;
  if p<>(s->>'turn')::int then raise exception 'turn'; end if;
  if not (public.sg_draft_avail(s,p) ? c) then raise exception 'unavailable'; end if;
  s:=jsonb_set(s,array['picks',ps],(s->'picks'->ps)||to_jsonb(c));
  n:=(s->>'left')::int-1;
  if n>0 then return jsonb_set(s,'{left}',to_jsonb(n)); end if;
  si:=(s->>'si')::int+1;
  if si>=6 then return s||jsonb_build_object('phase','ban','si',si,'turn',1,'left',0); end if;
  return s||jsonb_build_object('si',si,'left',seqn[si+1],'turn',seqp[si+1]);
 elsif ph='ban' then
  if t is distinct from 'ban' then raise exception 'phase'; end if;
  if p<>(s->>'turn')::int then raise exception 'turn'; end if;
  if c is not distinct from (s->'picks'->os->>2) then raise exception 'anti'; end if;
  if not ((s->'picks'->os) ? c) then raise exception 'unavailable'; end if;
  s:=jsonb_set(s,array['ban',ps],to_jsonb(c));
  if p=1 then return jsonb_set(s,'{turn}',to_jsonb(2)); end if;
  s:=s||jsonb_build_object('phase','done','turn',null);
  return s||jsonb_build_object('final',jsonb_build_object(
   '1',(select coalesce(jsonb_agg(x order by ord),'[]'::jsonb) from jsonb_array_elements_text(s->'picks'->'1') with ordinality q(x,ord) where x is distinct from (s#>>'{ban,2}')),
   '2',(select coalesce(jsonb_agg(x order by ord),'[]'::jsonb) from jsonb_array_elements_text(s->'picks'->'2') with ordinality q(x,ord) where x is distinct from (s#>>'{ban,1}'))));
 end if;
 raise exception 'phase'; end $$;

-- Action automatique d'un joueur qui dépasse le délai : coup légal aléatoire
create or replace function public.sg_draft_auto(s jsonb, p int) returns jsonb language plpgsql volatile set search_path=public as $$
declare ph text:=s->>'phase'; c text; os text:=(3-p)::text;
begin
 if ph='preban' then
  select x into c from jsonb_array_elements_text(s->'pool'->os) x order by random() limit 1;
  return jsonb_build_object('t','preban','card',c);
 elsif ph='select' then
  select x into c from jsonb_array_elements_text(public.sg_draft_avail(s,p)) x order by random() limit 1;
  return jsonb_build_object('t','pick','card',c);
 elsif ph='ban' then
  select x into c from jsonb_array_elements_text(s->'picks'->os) with ordinality t(x,ord) where ord<>3 order by random() limit 1;
  return jsonb_build_object('t','ban','card',c);
 end if;
 return null; end $$;

-- ---------- Traitement des délais et déconnexions (appelé avant chaque lecture / action) ----------
create or replace function public.sg_draft_tick(did uuid) returns void language plpgsql security definer set search_path=public as $$
declare d public.sg_drafts; s jsonb; ph text; pend int[]; q int; i int:=0;
begin
 select * into d from public.sg_drafts where id=did for update;
 if not found then return; end if;
 if d.status='waiting' then
  if d.created_at<now()-interval '15 minutes' then update public.sg_drafts set status='cancelled',reason='expired',rev=rev+1,updated_at=now() where id=did; end if;
  return; end if;
 if d.status<>'active' then return; end if;
 if d.seen1<now()-interval '60 seconds' then update public.sg_drafts set status='cancelled',reason='disconnect:1',rev=rev+1,updated_at=now() where id=did; return; end if;
 if d.seen2<now()-interval '60 seconds' then update public.sg_drafts set status='cancelled',reason='disconnect:2',rev=rev+1,updated_at=now() where id=did; return; end if;
 if d.deadline is null or d.deadline>=now() then return; end if;
 s:=d.state; ph:=s->>'phase';
 if ph='preban' then pend:=array(select k from unnest(array[1,2]) k where jsonb_typeof(s#>array['pre',k::text])='null');
 else pend:=array[(s->>'turn')::int]; end if;
 foreach q in array pend loop
  s:=public.sg_draft_apply(s,q,public.sg_draft_auto(s,q));
  if q=1 then d.miss1:=d.miss1+1; else d.miss2:=d.miss2+1; end if;
 end loop;
 d.rev:=d.rev+1; d.state:=s;
 if s->>'phase'='done' then d.status:='done'; d.deadline:=null;
 else d.deadline:=now()+make_interval(secs=>public.sg_draft_secs(s->>'phase')); end if;
 if d.miss1>=3 then d.status:='cancelled'; d.reason:='timeout:1'; elsif d.miss2>=3 then d.status:='cancelled'; d.reason:='timeout:2'; end if;
 update public.sg_drafts set state=d.state,rev=d.rev,status=d.status,reason=d.reason,deadline=d.deadline,miss1=d.miss1,miss2=d.miss2,updated_at=now() where id=did;
end $$;

-- Vue d'un joueur (le preban adverse reste caché tant que les deux n'ont pas validé)
create or replace function public.sg_draft_view(did uuid, viewer uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare d public.sg_drafts; me int; s jsonb; os text;
begin
 select * into d from public.sg_drafts where id=did;
 if not found then raise exception 'notfound'; end if;
 me:=case when viewer=d.p1 then 1 when viewer=d.p2 then 2 else null end;
 if me is null then raise exception 'forbidden'; end if;
 s:=d.state; os:=(3-me)::text;
 if s is not null and s->>'phase'='preban' then
  s:=jsonb_set(s,array['pre',os],case when jsonb_typeof(s#>array['pre',os])='null' then 'null'::jsonb else to_jsonb(true) end); end if;
 return jsonb_build_object('id',d.id,'code',d.code,'status',d.status,'reason',d.reason,'me',me,'rev',d.rev,
  'deadline',case when d.deadline is null then null else (extract(epoch from d.deadline)*1000)::bigint end,
  'now',(extract(epoch from now())*1000)::bigint,
  'players',jsonb_build_object('1',jsonb_build_object('name',d.n1,'icon',d.i1),'2',jsonb_build_object('name',d.n2,'icon',d.i2)),
  'miss',jsonb_build_object('1',d.miss1,'2',d.miss2),'state',s); end $$;

create or replace function public.sg_draft_who(u uuid, out nm text, out ic text) language plpgsql security definer set search_path=public as $$
begin
 select username, icon into nm, ic from public.sg_profiles where user_id=u;
 if nm is null then select pseudo into nm from public.player_saves where user_id=u; end if;
 nm:=coalesce(nm,'Joueur'); end $$;

-- ---------- API (comptes connectés uniquement) ----------
create or replace function public.sg_draft_create(p_pool jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); pool jsonb; w record; code text; al text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; k int:=0; did uuid;
begin
 if u is null then raise exception 'auth'; end if;
 pool:=public.sg_draft_clean_pool(p_pool);
 update public.sg_drafts set status='cancelled',reason='replaced',rev=rev+1,updated_at=now() where (p1=u or p2=u) and status in ('waiting','active');
 delete from public.sg_drafts where updated_at<now()-interval '6 hours';
 select * into w from public.sg_draft_who(u);
 loop
  code:=''; for k in 1..6 loop code:=code||substr(al,1+floor(random()*length(al))::int,1); end loop;
  begin
   insert into public.sg_drafts(code,p1,n1,i1,pool1) values(code,u,w.nm,w.ic,pool) returning id into did; exit;
  exception when unique_violation then null; end;
 end loop;
 return public.sg_draft_view(did,u); end $$;

create or replace function public.sg_draft_join(p_code text, p_pool jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); pool jsonb; d public.sg_drafts; w record;
begin
 if u is null then raise exception 'auth'; end if;
 pool:=public.sg_draft_clean_pool(p_pool);
 select * into d from public.sg_drafts where code=upper(btrim(coalesce(p_code,''))) for update;
 if not found then raise exception 'notfound'; end if;
 if d.p1=u then raise exception 'self'; end if;
 if d.status='active' then raise exception 'full'; end if;
 if d.status<>'waiting' then raise exception 'closed'; end if;
 if d.created_at<now()-interval '15 minutes' then update public.sg_drafts set status='cancelled',reason='expired',rev=rev+1,updated_at=now() where id=d.id; raise exception 'closed'; end if;
 update public.sg_drafts set status='cancelled',reason='replaced',rev=rev+1,updated_at=now() where (p1=u or p2=u) and status in ('waiting','active') and id<>d.id;
 select * into w from public.sg_draft_who(u);
 update public.sg_drafts set p2=u,n2=w.nm,i2=w.ic,seen2=now(),seen1=now(),status='active',rev=rev+1,state=public.sg_draft_init(d.pool1,pool),
  deadline=now()+make_interval(secs=>public.sg_draft_secs('preban')),updated_at=now() where id=d.id;
 return public.sg_draft_view(d.id,u); end $$;

create or replace function public.sg_draft_get(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'auth'; end if;
 update public.sg_drafts set seen1=case when p1=u then now() else seen1 end, seen2=case when p2=u then now() else seen2 end where id=p_id and (p1=u or p2=u);
 perform public.sg_draft_tick(p_id);
 return public.sg_draft_view(p_id,u); end $$;

create or replace function public.sg_draft_act(p_id uuid, p_act jsonb, p_rev int) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); d public.sg_drafts; me int; s jsonb;
begin
 if u is null then raise exception 'auth'; end if;
 update public.sg_drafts set seen1=case when p1=u then now() else seen1 end, seen2=case when p2=u then now() else seen2 end where id=p_id and (p1=u or p2=u);
 perform public.sg_draft_tick(p_id);
 select * into d from public.sg_drafts where id=p_id for update;
 if not found then raise exception 'notfound'; end if;
 me:=case when u=d.p1 then 1 when u=d.p2 then 2 else null end;
 if me is null then raise exception 'forbidden'; end if;
 if d.status<>'active' then raise exception 'closed'; end if;
 if p_rev is distinct from d.rev then raise exception 'stale'; end if;
 s:=public.sg_draft_apply(d.state,me,p_act);
 if me=1 then d.miss1:=0; else d.miss2:=0; end if;
 update public.sg_drafts set state=s,rev=rev+1,miss1=d.miss1,miss2=d.miss2,updated_at=now(),
  status=case when s->>'phase'='done' then 'done' else 'active' end,
  deadline=case when s->>'phase'='done' then null
                when s->>'phase'<>d.state->>'phase' or s->>'turn' is distinct from d.state->>'turn' then now()+make_interval(secs=>public.sg_draft_secs(s->>'phase'))
                else deadline end
  where id=p_id;
 return public.sg_draft_view(p_id,u); end $$;

create or replace function public.sg_draft_leave(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); d public.sg_drafts;
begin
 if u is null then raise exception 'auth'; end if;
 select * into d from public.sg_drafts where id=p_id for update;
 if not found then raise exception 'notfound'; end if;
 if u<>d.p1 and u is distinct from d.p2 then raise exception 'forbidden'; end if;
 if d.status in ('waiting','active') then
  update public.sg_drafts set status='cancelled',reason='left:'||case when u=d.p1 then '1' else '2' end,rev=rev+1,updated_at=now() where id=p_id; end if;
 return public.sg_draft_view(p_id,u); end $$;

revoke all on function public.sg_draft_create(jsonb),public.sg_draft_join(text,jsonb),public.sg_draft_get(uuid),public.sg_draft_act(uuid,jsonb,int),public.sg_draft_leave(uuid) from public,anon;
grant execute on function public.sg_draft_create(jsonb),public.sg_draft_join(text,jsonb),public.sg_draft_get(uuid),public.sg_draft_act(uuid,jsonb,int),public.sg_draft_leave(uuid) to authenticated;
revoke all on function public.sg_draft_tick(uuid),public.sg_draft_view(uuid,uuid),public.sg_draft_who(uuid),public.sg_draft_apply(jsonb,int,jsonb),public.sg_draft_auto(jsonb,int),
 public.sg_draft_avail(jsonb,int),public.sg_draft_init(jsonb,jsonb),public.sg_draft_clean_pool(jsonb),public.sg_draft_secs(text) from public,anon,authenticated;
