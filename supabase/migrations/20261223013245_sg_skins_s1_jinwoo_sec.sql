-- Skins saison 1 : Sung Jin Woo SEC (appliqué sur la base le 2026-12-23).
insert into public.sg_pool(n,r,b) values ('Sung Jin Woo · Éveil du Chasseur','SEC',4) on conflict (n,b) do update set r=excluded.r;
