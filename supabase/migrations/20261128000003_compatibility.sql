-- =============================================================================
-- Fase 5 — Compatibilidad entre jugadores: qué tan parecido califican dos
-- personas los juegos que jugaron los dos.
--   porcentaje = round(100 - promedio de |mi nota - su nota|), mínimo 0
-- Con menos de 3 juegos en común no hay porcentaje (sería poco confiable).
-- Devuelve los 3 juegos con más diferencia (y el porcentaje en cada fila).
-- "security invoker": respeta RLS (no cuenta notas ocultas de otros).
-- =============================================================================
create function public.compatibility(p_other uuid)
returns table (percent int, shared int, game_slug text, game_name text, my_score smallint, their_score smallint, diff int)
language sql
stable
set search_path = ''
as $$
  with pairs as (
    select g.slug, g.name, mine.score as my_score, theirs.score as their_score,
           abs(mine.score - theirs.score) as diff
    from public.ratings mine
    join public.ratings theirs on theirs.game_id = mine.game_id and theirs.user_id = p_other
    join public.games g on g.id = mine.game_id
    where mine.user_id = (select auth.uid()) and p_other <> (select auth.uid())
  ),
  summary as (
    select greatest(0, round(100 - avg(diff)))::int as percent, count(*)::int as shared from pairs
  )
  select s.percent, s.shared, p.slug, p.name, p.my_score, p.their_score, p.diff::int
  from pairs p cross join summary s
  where s.shared >= 3
  order by p.diff desc, p.name
  limit 3;
$$;

revoke execute on function public.compatibility(uuid) from public;
grant execute on function public.compatibility(uuid) to anon, authenticated;
