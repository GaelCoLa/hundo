-- =============================================================================
-- Fase 5 — Notificaciones: "útil" recibido, nuevo seguidor y reseña ocultada
-- por moderación. Las crean SOLO los triggers de la base (nadie puede crearlas
-- desde la página), cada uno ve solo las suyas, y se borran a los 90 días.
-- =============================================================================
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,  -- quien la recibe
  kind       text not null check (kind in ('helpful', 'follow', 'hidden')),
  actor_id   uuid references public.profiles (id) on delete cascade,           -- quien la causó
  rating_id  uuid references public.ratings (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at    timestamptz
);
create index notifications_user_recent_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "users read their own notifications" on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy "users mark their own notifications" on public.notifications for update to authenticated
  using (user_id = (select auth.uid()));

-- Solo leer y marcar como leída (read_at). Crear: solo los triggers.
revoke all on public.notifications from anon, authenticated;
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- "Útil" recibido → aviso al autor de la reseña (nunca a uno mismo), como
-- mucho uno por persona y reseña cada 24 h (marcar y desmarcar diez veces no
-- llena la campana).
create function public.notify_helpful()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, kind, actor_id, rating_id)
  select r.user_id, 'helpful', new.user_id, r.id
  from public.ratings r
  where r.id = new.rating_id and r.user_id <> new.user_id
    and not exists (
      select 1 from public.notifications n
      where n.kind = 'helpful' and n.actor_id = new.user_id and n.rating_id = new.rating_id
        and n.created_at > now() - interval '24 hours'
    );
  return null;
end;
$$;

create trigger review_likes_notify
  after insert on public.review_likes
  for each row execute function public.notify_helpful();

-- Nuevo seguidor → aviso, pero como mucho uno por persona cada 24 h (seguir y
-- dejar de seguir diez veces no llena la campana).
create function public.notify_follow()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.notifications n
    where n.user_id = new.followee_id and n.actor_id = new.follower_id and n.kind = 'follow'
      and n.created_at > now() - interval '24 hours'
  ) then
    insert into public.notifications (user_id, kind, actor_id) values (new.followee_id, 'follow', new.follower_id);
  end if;
  return null;
end;
$$;

create trigger follows_notify
  after insert on public.follows
  for each row execute function public.notify_follow();

revoke execute on function public.notify_helpful(), public.notify_follow() from public, anon, authenticated;

-- Moderación: igual que antes, y además avisa al autor cuando se oculta su reseña.
create or replace function public.moderate_rating(p_rating_id uuid, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  update public.ratings set is_hidden = p_hidden where id = p_rating_id;
  if p_hidden then
    update public.reports set status = 'resolved', resolved_at = now()
    where rating_id = p_rating_id and status = 'open';
    insert into public.notifications (user_id, kind, rating_id)
    select user_id, 'hidden', id from public.ratings where id = p_rating_id;
  end if;
end;
$$;

-- Limpieza nocturna: las notificaciones de más de 90 días se borran.
select cron.schedule(
  'cleanup-notifications',
  '30 3 * * *',
  $$delete from public.notifications where created_at < now() - interval '90 days'$$
);
