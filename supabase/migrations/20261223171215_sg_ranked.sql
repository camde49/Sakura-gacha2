-- Ranked (saisons de 14 jours, matchmaking, historique, classement, récompenses, admins exclus). Client : js/modes/ranked.js
create table public.sg_ranked(user_id uuid, season int, pts int not null default 0, wins int not null default 0, losses int not null default 0, claimed boolean not null default false, primary key(user_id,season));
create table public.sg_rk_queue(user_id uuid primary key, seen timestamptz not null default now(), match_id uuid);
create table public.sg_rk_matches(id uuid primary key default gen_random_uuid(), p1 uuid not null, p2 uuid not null, code text, r1 boolean, r2 boolean, status text not null default 'open', winner uuid, gain int not null default 0, season int, created_at timestamptz not null default now(), reported_at timestamptz);
alter table public.sg_ranked enable row level security;
alter table public.sg_rk_queue enable row level security;
alter table public.sg_rk_matches enable row level security;

create function public.rk_season() returns int language sql stable set search_path=public as
$$ select ((now() at time zone 'Europe/Paris')::date - date '2026-12-21')/14 + 1 $$;

create function public.rk_finish(m uuid, w uuid) returns void language plpgsql security definer set search_path=public as $$
declare x sg_rk_matches; l uuid; g int:=0; s int:=rk_season();
begin
 update sg_rk_matches set status='done', winner=w, season=s where id=m and status='open' returning * into x;
 if not found then return; end if;
 l:=case when w=x.p1 then x.p2 else x.p1 end;
 if not exists(select 1 from admins where user_id=w) then
  g:=25;
  insert into sg_ranked(user_id,season,pts,wins) values(w,s,g,1) on conflict(user_id,season) do update set pts=sg_ranked.pts+g, wins=sg_ranked.wins+1;
  perform bp_add_level(w,1);
 end if;
 if not exists(select 1 from admins where user_id=l) then
  insert into sg_ranked(user_id,season,losses) values(l,s,1) on conflict(user_id,season) do update set losses=sg_ranked.losses+1;
 end if;
 update sg_rk_matches set gain=g where id=m;
end $$;

create function public.rk_settle() returns void language plpgsql security definer set search_path=public as $$
declare x record;
begin
 for x in select * from sg_rk_matches where status='open' and reported_at<now()-interval '90 seconds' and (r1 or r2) for update skip locked loop
  perform rk_finish(x.id, case when x.r1 then x.p1 else x.p2 end);
 end loop;
end $$;

create function public.rk_search() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); mid uuid; o uuid; x sg_rk_matches;
begin
 if u is null then raise exception 'auth'; end if;
 perform pg_advisory_xact_lock(hashtext('sg_rk_queue'));
 delete from sg_rk_queue where seen<now()-interval '30 seconds';
 insert into sg_rk_queue(user_id) values(u) on conflict(user_id) do update set seen=now();
 select q.match_id into mid from sg_rk_queue q join sg_rk_matches m on m.id=q.match_id and m.status='open' and m.created_at>now()-interval '1 minute' where q.user_id=u;
 if mid is null then
  select q.user_id into o from sg_rk_queue q left join sg_ranked r on r.user_id=q.user_id and r.season=rk_season()
   where q.user_id<>u and q.match_id is null and q.seen>now()-interval '8 seconds'
   order by abs(coalesce(r.pts,0)-coalesce((select pts from sg_ranked where user_id=u and season=rk_season()),0)) limit 1;
  if o is null then update sg_rk_queue set match_id=null where user_id=u; return '{}'::jsonb; end if;
  insert into sg_rk_matches(p1,p2) values(o,u) returning id into mid;
  update sg_rk_queue set match_id=mid where user_id in(o,u);
 end if;
 select * into x from sg_rk_matches where id=mid;
 return jsonb_build_object('match',mid,'host',x.p1=u,'foe',(select nm from sg_draft_who(case when x.p1=u then x.p2 else x.p1 end)));
end $$;

create function public.rk_cancel() returns void language sql security definer set search_path=public as
$$ delete from sg_rk_queue where user_id=auth.uid() $$;

create function public.rk_room(p_match uuid, p_code text default null) returns text language plpgsql security definer set search_path=public as $$
declare c text;
begin
 if p_code is not null then update sg_rk_matches set code=left(p_code,6) where id=p_match and p1=auth.uid() and status='open'; end if;
 select code into c from sg_rk_matches where id=p_match and auth.uid() in(p1,p2);
 return c;
end $$;

create function public.rk_report(p_match uuid, p_won boolean) returns void language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); x sg_rk_matches;
begin
 select * into x from sg_rk_matches where id=p_match and status='open' and u in(p1,p2) for update;
 if not found then return; end if;
 if not exists(select 1 from sg_drafts where p1=x.p1 and p2=x.p2 and status='done' and created_at>=x.created_at) then return; end if;
 if u=x.p1 then x.r1:=coalesce(x.r1,p_won); else x.r2:=coalesce(x.r2,p_won); end if;
 update sg_rk_matches set r1=x.r1, r2=x.r2, reported_at=coalesce(reported_at,now()) where id=x.id;
 if x.r1 and x.r2 then update sg_rk_matches set status='void' where id=x.id;
 elsif not p_won then perform rk_finish(x.id, case when u=x.p1 then x.p2 else x.p1 end);
 end if;
end $$;

create function public.rk_home() returns jsonb language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); s int:=rk_season(); r record; t int; e bigint; te bigint:=0; best int:=-1; adm boolean;
 rw int[]:=array[200,300,400,600,800,1000,1300,1600,2000,2400,2900,3500,4200,5000];
begin
 if u is null then raise exception 'auth'; end if;
 perform rk_settle();
 adm:=exists(select 1 from admins where user_id=u);
 if not adm and exists(select 1 from sg_wallet where user_id=u) then
  for r in select * from sg_ranked where user_id=u and season<s and not claimed and wins>0 for update loop
   t:=case when r.pts>=1400 then 13 else least(12,r.pts/100) end;
   e:=rw[t+1]; te:=te+e; best:=greatest(best,t);
   update sg_ranked set claimed=true where user_id=u and season=r.season;
  end loop;
  if te>0 then
   update sg_wallet set em=em+te, d=d+te*3/2, updated_at=now() where user_id=u;
   insert into sg_ledger(user_id,src,d,em) values(u,'ranked_season',te*3/2,te);
  end if;
 end if;
 return jsonb_build_object('season',s,'admin',adm,
  'ends',(extract(epoch from ((date '2026-12-21'+s*14)::timestamp at time zone 'Europe/Paris'))*1000)::bigint,
  'me',coalesce((select jsonb_build_object('pts',pts,'w',wins,'l',losses) from sg_ranked where user_id=u and season=s),'{"pts":0,"w":0,"l":0}'),
  'reward',case when te>0 then jsonb_build_object('em',te,'d',te*3/2,'tier',best) end,
  'board',coalesce((select jsonb_agg(z) from (select (select nm from sg_draft_who(k.user_id)) n, k.pts, k.wins w, k.user_id=u me from sg_ranked k where k.season=s and not exists(select 1 from admins a where a.user_id=k.user_id) order by k.pts desc, k.wins desc limit 50) z),'[]'),
  'history',coalesce((select jsonb_agg(z) from (select (select nm from sg_draft_who(case when m.p1=u then m.p2 else m.p1 end)) foe, m.winner=u won, case when m.winner=u then m.gain else 0 end gain, m.created_at at from sg_rk_matches m where u in(m.p1,m.p2) and m.status='done' order by m.created_at desc limit 20) z),'[]'));
end $$;

revoke execute on function public.rk_finish(uuid,uuid), public.rk_settle() from public, anon, authenticated;
revoke execute on function public.rk_search(), public.rk_cancel(), public.rk_room(uuid,text), public.rk_report(uuid,boolean), public.rk_home() from public, anon;
grant execute on function public.rk_search(), public.rk_cancel(), public.rk_room(uuid,text), public.rk_report(uuid,boolean), public.rk_home() to authenticated;
