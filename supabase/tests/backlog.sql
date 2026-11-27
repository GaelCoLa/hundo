-- =============================================================================
-- Lista "Quiero jugar" (backlog): reglas y límite. Transacción con rollback.
--   npx supabase db query --remote --yes --file supabase/tests/backlog.sql
-- =============================================================================
begin;

insert into public.games (id, slug, name, igdb_synced_at)
select 999400000 + i, 'bl-' || i, 'Backlog ' || i, now() from generate_series(1, 3) as i;

insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, email_confirmed_at, created_at, updated_at) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bl-1@example.com', '{"username":"bl_one"}', now(), now(), now()),
  ('00000000-0000-0000-0000-0000000000b9', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bl-9@example.com', '{"username":"bl_nine"}', now(), now(), now());

-- b1 ya calificó el juego 3.
insert into public.ratings (user_id, game_id, score) values ('00000000-0000-0000-0000-0000000000b1', 999400003, 70);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}', true);

insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b1', 999400001);

do $$ begin
  begin
    insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b1', 999400001);
    assert false, 'no puede agregar dos veces el mismo juego';
  exception when unique_violation then null; end;

  begin
    insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b1', 999400003);
    assert false, 'no puede agregar un juego que ya califico';
  exception when insufficient_privilege then null; end;

  begin
    insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b9', 999400002);
    assert false, 'no puede agregar a la lista de otro';
  exception when insufficient_privilege then null; end;
end $$;

-- Calificar un juego de la lista lo saca de la lista.
insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b1', 999400002);
insert into public.ratings (user_id, game_id, score) values ('00000000-0000-0000-0000-0000000000b1', 999400002, 85);
do $$ begin
  assert not exists (select 1 from public.backlog where user_id = '00000000-0000-0000-0000-0000000000b1' and game_id = 999400002),
    'al calificar, el juego sale de la lista';
end $$;

-- Límite de 500: b9 ya tiene 500 (cargados como postgres); el 501 no entra.
reset role;
insert into public.games (id, slug, name, igdb_synced_at)
select 999410000 + i, 'bl-many-' || i, 'Many ' || i, now() from generate_series(1, 501) as i;
insert into public.backlog (user_id, game_id)
select '00000000-0000-0000-0000-0000000000b9', 999410000 + i from generate_series(1, 500) as i;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b9","role":"authenticated"}', true);
do $$ begin
  begin
    insert into public.backlog (user_id, game_id) values ('00000000-0000-0000-0000-0000000000b9', 999410501);
    assert false, 'maximo 500 juegos en la lista';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
select 'backlog tests passed' as result;
rollback;
