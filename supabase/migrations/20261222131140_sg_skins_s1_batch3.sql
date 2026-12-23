-- Skins saison 1, lot 3 (déjà appliqué sur la base le 2026-12-22 ; gardé ici comme trace).
insert into public.sg_pool(n,r,b) values
  ('Edel · Ombre Silencieuse','LR',4),
  ('Serie · Parasol sous la Pluie','UR',4),
  ('Ubel · Sourire Tranchant','SSR',4),
  ('Ubel · Robe de Cendres','UR',4),
  ('Ubel · Lance au Vent','R',4),
  ('Fern · Éclat Magique','SR',4),
  ('Fern · Bâton de Bois','SSR',4),
  ('Fern · Promenade Nocturne','UR',4),
  ('Frieren · Reflet du Bassin','LR',4),
  ('Frieren · Argent Éclatant','SEC',4),
  ('Serie · Chevelure Dorée','UR',4),
  ('Baek Yoonho · Bras Blindés','R',4),
  ('Baek Yoonho · Regard de Tigre','SSR',4),
  ('Choi Jong-in · Dos Écarlate','SR',4),
  ('Choi Jong-in · Flammes Ardentes','SSR',4),
  ('Choi Jong-in · Mage Élégant','R',4),
  ('Goto Ryuji · Président en Costume','N',4),
  ('Sung Jin Woo · Lame Foudroyante','SR',4),
  ('Sung Jin Woo · Armée des Ombres','SSR',4),
  ('Megumin · Chomusuke sur le Chapeau','LR',4)
on conflict (n,b) do update set r=excluded.r;
