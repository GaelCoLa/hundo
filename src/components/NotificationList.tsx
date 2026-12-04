// Lista de las últimas 50 notificaciones de quien está conectado. La usan la
// página /notifications y la ventana emergente que abre la campana.
import { redirect } from "next/navigation";
import { locale } from "next/root-params";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { MarkNotificationsRead } from "@/components/MarkNotificationsRead";
import { StaggerItem, StaggerList } from "@/components/motion/Stagger";

type Row = {
  id: string;
  kind: "helpful" | "follow" | "hidden";
  created_at: string;
  read_at: string | null;
  // notifications tiene dos claves hacia profiles (quien recibe y quien causa):
  // el "!notifications_actor_id_fkey" trae a quien la causó.
  actor: { id: string; username: string; avatar_url: string | null } | null;
  ratings: { games: { slug: string; name: string } | null } | null;
};

/** inModal: dentro de la ventana emergente (fondo de las filas más oscuro). */
export async function NotificationList({ inModal = false }: { inModal?: boolean }) {
  const [user, lang] = await Promise.all([getCurrentUser(), locale()]);
  if (!user) redirect(`/${lang}/login?next=/notifications`);
  const [t, format, supabase] = await Promise.all([getTranslations("notifications"), getFormatter(), createClient()]);
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, created_at, read_at, actor:profiles!notifications_actor_id_fkey(id, username, avatar_url), ratings(games(slug, name))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<Row[]>();
  if (error) console.error("notifications failed", error.code, error.message);
  const rows = data ?? [];
  if (rows.length === 0) return <p className={`rounded-[20px] p-6 text-soft ${inModal ? "bg-bg/60" : "bg-surface"}`}>{t("empty")}</p>;

  return (
    <>
      <MarkNotificationsRead hasUnread={rows.some((r) => r.read_at === null)} />
      <StaggerList className="flex flex-col gap-2">
        {rows.map((n) => {
          const game = n.ratings?.games ?? null;
          const href = n.kind === "follow" && n.actor ? `/u/${n.actor.username}` : game ? `/games/${game.slug}` : "/";
          const text =
            n.kind === "helpful"
              ? t("helpful", { user: n.actor?.username ?? "?", game: game?.name ?? "" })
              : n.kind === "follow"
                ? t("follow", { user: n.actor?.username ?? "?" })
                : t("hidden", { game: game?.name ?? "" });
          return (
            <StaggerItem key={n.id}>
              <Link href={href} className={`flex items-center gap-4 rounded-[14px] p-3 hover:ring-2 hover:ring-line ${inModal ? "bg-bg/60" : "bg-surface"} ${n.read_at ? "" : "ring-2 ring-accent/40"}`}>
                {n.actor ? (
                  <Avatar username={n.actor.username} ownerId={n.actor.id} avatarPath={n.actor.avatar_url} size={40} />
                ) : (
                  <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-[14px] bg-scale-mediocre/20 text-scale-mediocre">!</span>
                )}
                <span className="flex grow flex-col">
                  <span className="text-[15px]">{text}</span>
                  <time dateTime={n.created_at} className="text-xs text-muted">
                    {format.relativeTime(new Date(n.created_at), new Date())}
                  </time>
                </span>
                {n.read_at ? null : <span aria-label={t("unread")} className="size-2.5 shrink-0 rounded-full bg-accent" />}
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerList>
    </>
  );
}
