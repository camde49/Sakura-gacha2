-- Bannière « Skins saison 1 » : 20 skins tirables (booster b = 4, voir js/items/skins-s1.js).
-- Les noms doivent rester IDENTIQUES à ceux de DEF dans skins-s1.js (« Personnage · Nom du skin »).
-- Aucune rareté SEC / Special dans ce booster : sg_summon retombe alors sur un skin au hasard du booster.
insert into public.sg_pool(n,r,b) values
  ('Luna · Étoile du Soir','R',4),
  ('Eris · Petite Bouderie','N',4),
  ('Chris · Servante Cambrioleuse','SSR',4),
  ('Chris · Bal Masqué','UR',4),
  ('Yunyun · Clin Complice','N',4),
  ('Yunyun · Androïde Mystère','SR',4),
  ('Wiz · Marchande Joyeuse','LR',4),
  ('Wiz · Liche Souveraine','UR',4),
  ('Wiz · Potions Renversées','SSR',4),
  ('Darkness · Croisée Printanière','SR',4),
  ('Darkness · Archère Cuirassée','R',4),
  ('Darkness · Plage et Tentacules','UR',4),
  ('Darkness · Sources Chaudes','SSR',4),
  ('Darkness · Croisée Rêveuse','LR',4),
  ('Satou Kazuma · Cape Verte','UR',4),
  ('Satou Kazuma · Danse du Village','LR',4),
  ('Satou Kazuma · Vol à la Tire','SR',4),
  ('Aqua · Sourire Malicieux','R',4),
  ('Aqua · Reflet des Abysses','SR',4),
  ('Aqua · Plongée Tropicale','SSR',4)
on conflict (n,b) do update set r=excluded.r;
