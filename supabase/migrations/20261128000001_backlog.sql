-- =============================================================================
-- Fase 5 — Lista "Quiero jugar" (backlog): juegos que alguien anota como
-- pendientes, sin calificarlos. Al calificar el juego, sale solo de la lista.
-- =============================================================================
create table public.backlog (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  game_id    bigint not null references public.games (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, game_id)
);
create index backlog_user_recent_idx on public.backlog (user_id, created_at desc);

alter table public.backlog enable row level security;

-- Pública, salvo la de un perfil suspendido (que solo ve su dueño).
create policy "backlog is public" on public.backlog for select
  using (
    exists (select 1 from public.profiles p
            where p.id = user_id and (p.is_suspended = false or p.id = (select auth.uid())))
  );

-- Cuántos juegos tiene alguien en su lista. Es una función "security definer"
-- porque una regla RLS de backlog no puede consultar la propia tabla backlog
-- (Postgres lo detecta como recursión infinita).
create function public.backlog_size(p_user uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int from public.backlog where user_id = p_user;
$$;
revoke execute on function public.backlog_size(uuid) from public, anon;
grant execute on function public.backlog_size(uuid) to authenticated;

-- Agregar: a tu lista, sin estar suspendido, un juego que no calificaste, y
-- hasta 500 juegos (un límite generoso que evita abusos).
create policy "users add to their own backlog" on public.backlog for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_suspended = false)
    and not exists (select 1 from public.ratings r where r.user_id = (select auth.uid()) and r.game_id = backlog.game_id)
    and public.backlog_size((select auth.uid())) < 500
  );

create policy "users remove from their own backlog" on public.backlog for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.backlog from anon, authenticated;
grant select on public.backlog to anon, authenticated;
grant insert, delete on public.backlog to authenticated;

-- Al calificar un juego, sale de la lista "Quiero jugar" de esa persona.
create function public.ratings_remove_from_backlog()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.backlog where user_id = new.user_id and game_id = new.game_id;
  return null;
end;
$$;

create trigger ratings_remove_from_backlog
  after insert on public.ratings
  for each row execute function public.ratings_remove_from_backlog();

revoke execute on function public.ratings_remove_from_backlog() from public, anon, authenticated;
