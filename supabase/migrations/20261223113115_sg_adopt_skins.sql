create table if not exists public.sg_skin_ids(id text primary key, n text not null);
alter table public.sg_skin_ids enable row level security;
revoke all on public.sg_skin_ids from anon, authenticated;
insert into public.sg_skin_ids(id,n) values ('luna-soir','Luna · Étoile du Soir'),('eris-bouderie','Eris · Petite Bouderie'),('chris-servante','Chris · Servante Cambrioleuse'),('chris-masque','Chris · Bal Masqué'),('yunyun-clin','Yunyun · Clin Complice'),('yunyun-android','Yunyun · Androïde Mystère'),('wiz-marchande','Wiz · Marchande Joyeuse'),('wiz-liche','Wiz · Liche Souveraine'),('wiz-potions','Wiz · Potions Renversées'),('darkness-croisee','Darkness · Croisée Printanière'),('darkness-archere','Darkness · Archère Cuirassée'),('darkness-plage','Darkness · Plage et Tentacules'),('darkness-sources','Darkness · Sources Chaudes'),('darkness-reve','Darkness · Croisée Rêveuse'),('kazuma-cape','Satou Kazuma · Cape Verte'),('kazuma-danse','Satou Kazuma · Danse du Village'),('kazuma-steal','Satou Kazuma · Vol à la Tire'),('aqua-sourire','Aqua · Sourire Malicieux'),('aqua-abysses','Aqua · Reflet des Abysses'),('aqua-plongee','Aqua · Plongée Tropicale'),('aqua-crise','Aqua · Crise de Déesse'),('aqua-cri','Aqua · Cri de la Déesse'),('aqua-lumiere','Aqua · Lumière Divine'),('aqua-danse','Aqua · Danse Triomphale'),('megumin-etincelles','Megumin · Étincelles Explosives'),('megumin-chat','Megumin · Sorcière au Chat'),('megumin-neige','Megumin · Capuche des Neiges'),('megumin-moue','Megumin · Moue Boudeuse'),('megumin-chapeau','Megumin · Chapeau Écarlate'),('wolbach-flammes','Wolbach · Flammes Rouges'),('laufen-gourmandise','Laufen · Gourmandise'),('laufen-mauve','Laufen · Robe Mauve'),('ehre-hexagone','Ehre · Magie Hexagonale'),('methode-sourire','Methode · Sourire Maternel'),('methode-hache','Methode · Hache Blanche'),('methode-canne','Methode · Main sur la Canne'),('lawine-manga','Lawine · Portrait Manga'),('kanne-falaise','Kanne · Falaise au Crépuscule'),('wirbel-coin','Wirbel · Sourire en Coin'),('edel-estivale','Edel · Robe Estivale'),('edel-silence','Edel · Ombre Silencieuse'),('serie-parasol','Serie · Parasol sous la Pluie'),('ubel-sourire','Ubel · Sourire Tranchant'),('ubel-cendres','Ubel · Robe de Cendres'),('ubel-lance','Ubel · Lance au Vent'),('fern-eclat','Fern · Éclat Magique'),('fern-baton','Fern · Bâton de Bois'),('fern-nocturne','Fern · Promenade Nocturne'),('frieren-bassin','Frieren · Reflet du Bassin'),('frieren-argent','Frieren · Argent Éclatant'),('serie-doree','Serie · Chevelure Dorée'),('baek-bras','Baek Yoonho · Bras Blindés'),('baek-tigre','Baek Yoonho · Regard de Tigre'),('choi-dos','Choi Jong-in · Dos Écarlate'),('choi-flammes','Choi Jong-in · Flammes Ardentes'),('choi-mage','Choi Jong-in · Mage Élégant'),('goto-costume','Goto Ryuji · Président en Costume'),('jinwoo-lame','Sung Jin Woo · Lame Foudroyante'),('jinwoo-ombres','Sung Jin Woo · Armée des Ombres'),('megumin-chomusuke','Megumin · Chomusuke sur le Chapeau'),('jinwoo-eveil','Sung Jin Woo · Éveil du Chasseur')
on conflict (id) do update set n = excluded.n;

-- à la reprise d'une sauvegarde : les skins de bannière déjà obtenus entrent dans la collection serveur
create or replace function public.sg_adopt_skins() returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if coalesce(current_setting('sg.adopt', true), '') = '1' then
    insert into public.sg_cards(user_id, n, qty)
    select new.user_id, m.n, least(public.sg_i(k.value), 999)
      from jsonb_each(public.sg_o(new.data->'sk')) k join public.sg_skin_ids m on m.id = k.key
     where public.sg_i(k.value) > 0
    on conflict (user_id, n) do update set qty = greatest(public.sg_cards.qty, excluded.qty);
    update public.sg_cards set used = qty, used_sh = sh where user_id = new.user_id;
  end if;
  return new;
end $$;
revoke all on function public.sg_adopt_skins() from public, anon, authenticated;
create trigger sg_state_adopt_skins after insert or update on public.sg_state for each row execute function public.sg_adopt_skins();

do $$
declare src text;
begin
  select pg_get_functiondef('public.sg_save(jsonb,boolean)'::regprocedure) into src;
  src := replace(src, $q$'2026-12-23 12:00:00+00'$q$, $q$'2026-12-23 20:00:00+00'$q$);
  src := replace(src, $q$      insert into public.sg_state(user_id, data) values (u, doc)$q$, $q$      perform set_config('sg.adopt', '1', true);
      insert into public.sg_state(user_id, data) values (u, doc)$q$);
  src := replace(src, $q$      update public.sg_cards set used = qty, used_sh = sh where user_id = u;$q$, $q$      perform set_config('sg.adopt', '', true);$q$);
  execute src;
end $$;
