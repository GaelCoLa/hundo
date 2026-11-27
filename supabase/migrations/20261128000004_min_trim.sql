-- =============================================================================
-- Recorte mínimo de 1 voto por punta (decisión de Gael, 28/11/2026).
-- Con pocos votos (5 a 9), el 10 % redondeado hacia abajo daba 0: un solo voto
-- extremo (por ejemplo un 1 entre varios 90) bajaba la nota decenas de puntos.
-- Ahora siempre se descarta al menos el más alto y el más bajo. Desde 10 votos
-- el 10 % ya es 1 o más, así que no cambia nada.
-- =============================================================================
create or replace function public.refresh_game_stats(p_game_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_trimmed numeric;
  v_valid   int;
begin
  -- Bloquear la fila del juego ANTES de contar. Si dos personas califican el
  -- mismo juego a la vez, la segunda espera a que termine la primera y recién
  -- entonces cuenta, viendo también ese voto (en READ COMMITTED cada consulta
  -- siguiente toma una foto nueva de la base). Sin esto, la segunda podía
  -- guardar números que no incluían el voto de la primera.
  perform 1 from public.games where id = p_game_id for update;

  with valid as (
    select r.score, r.hours_played
    from public.ratings r
    join auth.users u on u.id = r.user_id
    join public.profiles p on p.id = r.user_id
    where r.game_id = p_game_id
      and u.email_confirmed_at is not null
      and u.created_at <= now() - interval '3 days'
      and p.is_suspended = false
  ),
  ranked as (
    select score,
           row_number() over (order by score) as rn,
           count(*) over () as n
    from valid
  )
  -- Recorte: el 10 % de cada punta, pero como mínimo 1 voto (con 5 a 9 votos
  -- el 10 % daría 0 y un solo voto extremo movería mucho la nota).
  select avg(score) filter (where rn > greatest(1, floor(n * 0.10)) and rn <= n - greatest(1, floor(n * 0.10))),
         count(*)
    into v_trimmed, v_valid
  from ranked;

  update public.games g set
    valid_ratings_count = v_valid,
    community_score = case when v_valid >= 5 then round(v_trimmed)::smallint end,
    score_distribution = s.distribution,
    avg_hours = s.avg_hours,
    ratings_count = c.ratings_count,
    reviews_count = c.reviews_count,
    updated_at = now()
  from (
    select array[
             count(*) filter (where r.score between 1 and 39),
             count(*) filter (where r.score between 40 and 59),
             count(*) filter (where r.score between 60 and 74),
             count(*) filter (where r.score between 75 and 84),
             count(*) filter (where r.score between 85 and 89),
             count(*) filter (where r.score between 90 and 95),
             count(*) filter (where r.score between 96 and 100)
           ]::int[] as distribution,
           round(avg(r.hours_played), 1) as avg_hours
    from public.ratings r
    join auth.users u on u.id = r.user_id
    join public.profiles p on p.id = r.user_id
    where r.game_id = p_game_id
      and u.email_confirmed_at is not null
      and u.created_at <= now() - interval '3 days'
      and p.is_suspended = false
  ) s,
  (
    select count(*)::int as ratings_count,
           count(*) filter (where nullif(trim(r.review), '') is not null)::int as reviews_count
    from public.ratings r
    where r.game_id = p_game_id and r.is_hidden = false
  ) c
  where g.id = p_game_id;
end;
$$;

-- Recalcular todos los juegos con la regla nueva.
select public.refresh_all_game_stats();
