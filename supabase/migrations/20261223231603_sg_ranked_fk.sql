-- Ranked : les points d'un compte supprimé disparaissent avec lui.
alter table public.sg_ranked add constraint sg_ranked_user_fk foreign key (user_id) references auth.users(id) on delete cascade;
alter table public.sg_rk_queue add constraint sg_rk_queue_user_fk foreign key (user_id) references auth.users(id) on delete cascade;
