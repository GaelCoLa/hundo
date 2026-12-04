// Tarjeta de una reseña: autor (con insignia si es Top reviewer), nota, horas,
// fecha, texto (tapado si tiene spoilers) y el botón "Útil".
// Con showGame muestra además el juego reseñado (página Reseñas).
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getScaleCategory } from "@/lib/scale";
import { isTopReviewer } from "@/lib/community";
import type { ReviewData } from "@/lib/reviews-server";
import { Cover } from "@/components/games/Cover";
import { coverUrl } from "@/lib/igdb/map";
import { ExpandableText } from "./ExpandableText";
import { Avatar } from "@/components/Avatar";
import { HelpfulButton } from "./HelpfulButton";
import { TopReviewerBadge } from "./TopReviewerBadge";
import { ReportButton } from "./ReportButton";

type Props = {
  review: ReviewData;
  /** Quién mira: null si no inició sesión. */
  viewerId: string | null;
  likedByViewer: boolean;
  /** Si quien mira puede reportar (con sesión y sin estar suspendido). */
  canReport?: boolean;
  /** A dónde volver después de iniciar sesión para votar. */
  path: string;
  showGame?: boolean;
};

export async function ReviewCard({ review: r, viewerId, likedByViewer, path, showGame = false, canReport = false }: Props) {
  const [t, tc, ts, format] = await Promise.all([getTranslations("game"), getTranslations("community"), getTranslations("scale"), getFormatter()]);
  const category = getScaleCategory(r.score);
  const meta = [
    r.hoursPlayed !== null ? t("hoursShort", { hours: r.hoursPlayed }) : null,
    r.finishedOn ? t("finished", { date: format.dateTime(new Date(`${r.finishedOn}T12:00:00Z`), { month: "short", year: "numeric" }) }) : null,
  ].filter(Boolean);
  const own = viewerId !== null && r.author?.id === viewerId;

  return (
    // --cat: el color de la categoría de la nota (borde de la izquierda y brillo).
    <article
      style={{ "--cat": category.color } as React.CSSProperties}
      className="group relative flex flex-col gap-3 overflow-hidden rounded-[22px] bg-surface p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_var(--cat)]"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 z-10 w-1 bg-[var(--cat)] opacity-70 transition-all duration-300 group-hover:w-1.5 group-hover:opacity-100" />
      {showGame && r.game ? (
        <Link href={`/games/${r.game.slug}`} className="relative isolate -mx-6 -mt-6 mb-1 flex items-center gap-4 overflow-hidden px-6 py-4 hover:text-accent">
          {/* Fondo: la misma portada, ampliada y borrosa. */}
          {coverUrl(r.game.coverImageId, "t_cover_big") ? (
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 scale-125 bg-cover bg-center opacity-35 blur-2xl transition duration-700 group-hover:scale-150 group-hover:opacity-50 motion-reduce:transition-none"
              style={{ backgroundImage: `url(${coverUrl(r.game.coverImageId, "t_cover_big")})` }}
            />
          ) : null}
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-surface" />
          <Cover imageId={r.game.coverImageId} name={r.game.name} size="t_cover_small" className="w-12 shrink-0 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9)] transition duration-300 group-hover:-rotate-3 group-hover:scale-105" />
          <span className="font-display text-2xl font-black uppercase leading-none">{r.game.name}</span>
        </Link>
      ) : null}
      <header className="flex items-center gap-3.5">
        <Avatar username={r.author?.username ?? "?"} ownerId={r.author?.id ?? ""} avatarPath={r.author?.avatarUrl ?? null} size={44} />
        <div className="flex grow flex-col">
          {r.author ? (
            <span className="flex flex-wrap items-center gap-2">
              <Link href={`/u/${r.author.username}`} className="font-semibold hover:underline">
                @{r.author.username}
              </Link>
              {isTopReviewer(r.author.helpfulReceived) ? <TopReviewerBadge /> : null}
            </span>
          ) : null}
          {meta.length > 0 ? <span className="text-sm text-muted">{meta.join(" · ")}</span> : null}
        </div>
        <span className="flex flex-col items-end">
          <span className="font-display text-[44px] font-black leading-none" style={{ color: category.color }}>
            {r.score}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: category.color }}>
            {ts(category.key)}
          </span>
        </span>
      </header>
      {r.hasSpoilers ? (
        <details className="group">
          <summary className="cursor-pointer text-sm font-semibold text-accent">{t("showSpoilers")}</summary>
          <div className="mt-2">
            <ExpandableText text={r.review} />
          </div>
        </details>
      ) : (
        <ExpandableText text={r.review} />
      )}
      <footer className="flex flex-wrap items-center gap-3 pt-1 text-sm text-muted">
        {own ? null : viewerId ? (
          <HelpfulButton ratingId={r.id} liked={likedByViewer} count={r.helpfulCount} />
        ) : (
          <Link href={`/login?next=${encodeURIComponent(path)}`} className="font-semibold text-accent underline underline-offset-4">
            {tc("signInToVote")}
          </Link>
        )}
        {own || !viewerId ? <span>{tc("helpfulCount", { count: r.helpfulCount })}</span> : null}
        {/* Reportar: solo con sesión y en reseñas ajenas. */}
        {viewerId && !own && canReport ? (
          <span className="ml-auto">
            <ReportButton ratingId={r.id} />
          </span>
        ) : null}
      </footer>
    </article>
  );
}
