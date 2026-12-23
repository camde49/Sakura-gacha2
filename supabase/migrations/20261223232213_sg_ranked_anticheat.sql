-- Ranked anti-triche. Le serveur ne croit plus un joueur seul :
--  · une victoire non confirmée n'est accordée que si l'adversaire a disparu (plus de signal depuis 60 s) ou après 60 min sans réponse ;
--  · aucun point si le combat a duré moins de 60 s, après 5 victoires comptées contre le même joueur en 24 h,
--    ou si l'équipe du vainqueur contient une carte absente de sa collection enregistrée sur le serveur.
-- Limite restante : le combat est calculé sur l'appareil de l'hôte.
alter table public.sg_rk_matches add column beat1 timestamptz, add column beat2 timestamptz,
 add column t0 timestamptz, add column o1 boolean, add column o2 boolean, add column note text;

create function public.rk_owns(u uuid, team jsonb) returns boolean language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_array_length(team),0)>0 and not exists(
  select 1 from jsonb_array_elements_text(team) t(n)
  where coalesce(public.sg_i((select data->'col'->t.n from sg_state where user_id=u)),0)<=0
    and not exists(select 1 from sg_cards c where c.user_id=u and c.n=t.n and c.qty+c.sh>0)) $$;

create or replace function public.rk_finish(m uuid, w uuid) returns void language plpgsql security definer set search_path=public as $$
declare x sg_rk_matches; l uuid; g int:=0; why text; s int:=rk_season();
begin
 update sg_rk_matches set status='done', winner=w, season=s where id=m and status='open' returning * into x;
 if not found then return; end if;
 l:=case when w=x.p1 then x.p2 else x.p1 end;
 if not exists(select 1 from admins where user_id=w) then
  if x.t0 is null or x.reported_at-x.t0<interval '60 seconds' then why:='combat trop court';
  elsif not coalesce(case when w=x.p1 then x.o1 else x.o2 end,false) then why:='équipe non vérifiée';
  elsif (select count(*) from sg_rk_matches k where k.winner=w and k.gain>0 and w in(k.p1,k.p2) and l in(k.p1,k.p2) and k.reported_at>now()-interval '24 hours')>=5
   then why:='limite contre ce joueur';
  else
   g:=25;
   insert into sg_ranked(user_id,season,pts,wins) values(w,s,g,1) on conflict(user_id,season) do update set pts=sg_ranked.pts+g, wins=sg_ranked.wins+1;
   perform bp_add_level(w,1);
  end if;
 end if;
 if not exists(select 1 from admins where user_id=l) then
  insert into sg_ranked(user_id,season,losses) values(l,s,1) on conflict(user_id,season) do update set losses=sg_ranked.losses+1;
 end if;
 update sg_rk_matches set gain=g, note=why where id=m;
end $$;

create or replace function public.rk_settle() returns void language plpgsql security definer set search_path=public as $$
declare x record;
begin
 for x in select * from sg_rk_matches where status='open' and (r1 or r2) and reported_at<now()-interval '60 seconds'
   and (case when r1 then coalesce(beat2,created_at) else coalesce(beat1,created_at) end < now()-interval '60 seconds'
        or reported_at<now()-interval '60 minutes')
   for update skip locked loop
  perform rk_finish(x.id, case when x.r1 then x.p1 else x.p2 end);
 end loop;
end $$;

create function public.rk_ping(p_match uuid) returns void language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'auth'; end if;
 update sg_rk_matches set beat1=case when p1=u then now() else beat1 end, beat2=case when p2=u then now() else beat2 end
  where id=p_match and status='open' and u in(p1,p2);
 perform rk_settle();
end $$;

create or replace function public.rk_report(p_match uuid, p_won boolean) returns void language plpgsql security definer set search_path=public as $$
declare u uuid:=auth.uid(); x sg_rk_matches; d sg_drafts;
begin
 select * into x from sg_rk_matches where id=p_match and status='open' and u in(p1,p2) for update;
 if not found or p_won is null then return; end if;
 if x.t0 is null then
  select * into d from sg_drafts where p1=x.p1 and p2=x.p2 and status='done' and created_at>=x.created_at order by created_at desc limit 1;
  if not found then return; end if;
  x.t0:=d.updated_at; x.o1:=rk_owns(x.p1,d.state->'final'->'1'); x.o2:=rk_owns(x.p2,d.state->'final'->'2');
 end if;
 if u=x.p1 then x.r1:=coalesce(x.r1,p_won); else x.r2:=coalesce(x.r2,p_won); end if;
 x.reported_at:=coalesce(x.reported_at,now());
 update sg_rk_matches set r1=x.r1, r2=x.r2, reported_at=x.reported_at, t0=x.t0, o1=x.o1, o2=x.o2 where id=x.id;
 if x.r1 and x.r2 then update sg_rk_matches set status='void' where id=x.id;
 elsif not p_won then perform rk_finish(x.id, case when u=x.p1 then x.p2 else x.p1 end);
 end if;
end $$;

create or replace function public.rk_home() returns jsonb language plpgsql security definer set search_path=public as $$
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
  'history',coalesce((select jsonb_agg(z) from (select m.id, case when m.winner=u then m.note end note, (select nm from sg_draft_who(case when m.p1=u then m.p2 else m.p1 end)) foe, m.winner=u won, case when m.winner=u then m.gain else 0 end gain, m.created_at at from sg_rk_matches m where u in(m.p1,m.p2) and m.status='done' order by m.created_at desc limit 20) z),'[]'));
end $$;

revoke execute on function public.rk_owns(uuid,jsonb), public.rk_finish(uuid,uuid), public.rk_settle() from public, anon, authenticated;
revoke execute on function public.rk_ping(uuid) from public, anon;
grant execute on function public.rk_ping(uuid) to authenticated;
