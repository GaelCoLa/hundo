// Campana de notificaciones de la cabecera, con la cantidad de no leídas.
// Depende de la sesión: se usa dentro de <Suspense>.
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { LinkPending } from "./LinkPending";

export async function NotificationBell({ userId }: { userId: string }) {
  const [t, supabase] = await Promise.all([getTranslations("notifications"), createClient()]);
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("read_at", null);
  const unread = count ?? 0;
  return (
    <Link
      href="/notifications"
      aria-label={unread > 0 ? t("bellUnread", { count: unread }) : t("bell")}
      className="btn-pop relative flex size-11 items-center justify-center rounded-[10px] bg-surface text-soft hover:text-ink"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 origin-top ${unread > 0 ? "animate-wiggle motion-reduce:animate-none" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unread > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 animate-pop-in min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-ink">
          {unread > 9 ? "9+" : unread}
        </span>
      ) : null}
      <LinkPending />
    </Link>
  );
}
