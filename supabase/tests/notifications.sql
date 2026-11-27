-- =============================================================================
-- Notificaciones: se crean solas (triggers), nunca por acciones propias, sin
-- spam de seguir/dejar de seguir, y cada uno ve solo las suyas. Con rollback.
--   npx supabase db query --remote --yes --file supabase/tests/notifications.sql
-- =============================================================================
begin;

insert into public.games (id, slug, name, igdb_synced_at) values (999500001, 'notif-game', 'Notif Game', now());
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at, created_at, updated_at) values
  ('00000000-0000-0000-0000-0000000000a5', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'n-a@example.com', '{"username":"notif_a"}', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000b5', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'n-b@example.com', '{"username":"notif_b"}', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000c5', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'n-c@example.com', '{"username":"notif_admin"}', now(), now(), now());
update public.profiles set is_admin = true where id = '00000000-0000-0000-0000-0000000000c5';
insert into public.ratings (user_id, game_id, score, review) values ('00000000-0000-0000-0000-0000000000b5', 999500001, 80, 'Reseña de B');
select set_config('test.review', (select id::text from public.ratings where user_id = '00000000-0000-0000-0000-0000000000b5'), true);

-- ------------------------------------------------------------ como A ---
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a5","role":"authenticated"}', true);

insert into public.review_likes (user_id, rating_id) values ('00000000-0000-0000-0000-0000000000a5', current_setting('test.review')::uuid);
-- Marcar y desmarcar "útil" varias veces tampoco llena la campana.
delete from public.review_likes where user_id = '00000000-0000-0000-0000-0000000000a5';
insert into public.review_likes (user_id, rating_id) values ('00000000-0000-0000-0000-0000000000a5', current_setting('test.review')::uuid);
delete from public.review_likes where user_id = '00000000-0000-0000-0000-0000000000a5';
insert into public.review_likes (user_id, rating_id) values ('00000000-0000-0000-0000-0000000000a5', current_setting('test.review')::uuid);
-- Seguir, dejar de seguir y volver a seguir: una sola notificación de "seguidor".
insert into public.follows (follower_id, followee_id) values ('00000000-0000-0000-0000-0000000000a5', '00000000-0000-0000-0000-0000000000b5');
delete from public.follows where follower_id = '00000000-0000-0000-0000-0000000000a5';
insert into public.follows (follower_id, followee_id) values ('00000000-0000-0000-0000-0000000000a5', '00000000-0000-0000-0000-0000000000b5');

do $$ begin
  assert (select count(*) from public.notifications) = 0, 'A no ve notificaciones ajenas (ni tiene propias)';
  begin
    insert into public.notifications (user_id, kind, actor_id) values ('00000000-0000-0000-0000-0000000000b5', 'follow', '00000000-0000-0000-0000-0000000000a5');
    assert false, 'nadie puede crear notificaciones desde la API';
  exception when insufficient_privilege then null; end;
end $$;

-- ------------------------------------------------------------ como B ---
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b5","role":"authenticated"}', true);
do $$ begin
  assert (select count(*) from public.notifications where kind = 'helpful') = 1, 'B recibe 1 notificacion de util';
  assert (select count(*) from public.notifications where kind = 'follow') = 1, 'B recibe 1 sola notificacion de seguidor';
  update public.notifications set read_at = now();
  assert (select count(*) from public.notifications where read_at is null) = 0, 'B puede marcar las suyas como leidas';
  begin
    update public.notifications set kind = 'hidden';
    assert false, 'solo se puede cambiar read_at';
  exception when insufficient_privilege then null; end;
end $$;

-- ------------------------------------------- admin oculta la reseña ---
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c5","role":"authenticated"}', true);
select public.moderate_rating(current_setting('test.review')::uuid, true);

reset role;
do $$ begin
  assert (select count(*) from public.notifications where user_id = '00000000-0000-0000-0000-0000000000b5' and kind = 'hidden') = 1,
    'B recibe aviso de reseña ocultada';
  assert (select count(*) from public.notifications where user_id = '00000000-0000-0000-0000-0000000000a5') = 0,
    'A no recibe nada por sus propias acciones';
end $$;

select 'notifications tests passed' as result;
rollback;
