-- =============================================================================
-- Compatibilidad entre jugadores. Transacción con rollback.
--   npx supabase db query --remote --yes --file supabase/tests/compatibility.sql
-- =============================================================================
begin;

insert into public.games (id, slug, name, igdb_synced_at)
select 999600000 + i, 'cmp-' || i, 'Cmp ' || i, now() from generate_series(1, 4) as i;
insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at, created_at, updated_at) values
  ('00000000-0000-0000-0000-0000000000e7', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cmp-me@example.com', '{"username":"cmp_me"}', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000e8', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cmp-other@example.com', '{"username":"cmp_other"}', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000e9', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cmp-twin@example.com', '{"username":"cmp_twin"}', now(), now(), now());

-- Yo: 90, 70, 50 en los juegos 1-3. El otro: 80, 70, 60 (y uno que yo no tengo).
insert into public.ratings (user_id, game_id, score) values
  ('00000000-0000-0000-0000-0000000000e7', 999600001, 90),
  ('00000000-0000-0000-0000-0000000000e7', 999600002, 70),
  ('00000000-0000-0000-0000-0000000000e7', 999600003, 50),
  ('00000000-0000-0000-0000-0000000000e8', 999600001, 80),
  ('00000000-0000-0000-0000-0000000000e8', 999600002, 70),
  ('00000000-0000-0000-0000-0000000000e8', 999600003, 60),
  ('00000000-0000-0000-0000-0000000000e8', 999600004, 10),
  -- El "gemelo" tiene mis mismas notas, pero solo en 2 juegos.
  ('00000000-0000-0000-0000-0000000000e9', 999600001, 90),
  ('00000000-0000-0000-0000-0000000000e9', 999600002, 70);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e7","role":"authenticated"}', true);

do $$
declare r record;
begin
  assert (select count(*) from public.compatibility('00000000-0000-0000-0000-0000000000e9')) = 0, 'con 2 juegos en comun no hay compatibilidad';
  select * into r from public.compatibility('00000000-0000-0000-0000-0000000000e8') limit 1;
  assert r.percent = 93, 'round(100 - (10+0+10)/3) = 93, salio ' || r.percent;
  assert r.shared = 3, 'comparten 3 juegos';
  assert r.diff = 10, 'primero un juego con 10 de diferencia';
  assert (select count(*) from public.compatibility('00000000-0000-0000-0000-0000000000e8')) = 3, 'hasta 3 juegos en desacuerdo';
end $$;

-- Notas idénticas en 3 juegos → 100%.
reset role;
insert into public.ratings (user_id, game_id, score) values ('00000000-0000-0000-0000-0000000000e9', 999600003, 50);
set local role authenticated;
do $$ begin
  assert (select percent from public.compatibility('00000000-0000-0000-0000-0000000000e9') limit 1) = 100, 'notas iguales dan 100';
end $$;

-- Sin sesión: nada.
select set_config('request.jwt.claims', '', true);
set local role anon;
do $$ begin
  assert (select count(*) from public.compatibility('00000000-0000-0000-0000-0000000000e8')) = 0, 'sin sesion no hay compatibilidad';
end $$;

reset role;
select 'compatibility tests passed' as result;
rollback;
