// Fila de un jugador en la página Jugadores: foto de perfil, @usuario (link al
// perfil), insignia si es Top reviewer, y cuántas calificaciones y "útil" tiene.
// En los rankings, los 3 primeros llevan oro, plata y bronce.
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isTopReviewer } from "@/lib/community";
import { Avatar } from "@/components/Avatar";
import { TopReviewerBadge } from "./TopReviewerBadge";

export type PlayerSummary = { id: string; username: string; avatarUrl: string | null; helpfulReceived: number; ratingsCount: number };

/** Oro, plata y bronce para el podio. */
const PODIUM = ["#f5c451", "#c9d1e0", "#d08b5b"] as const;

export function PlayerRow({ player, rank }: { player: PlayerSummary; rank?: number }) {
  const t = useTranslations("players");
  const medal = rank !== undefined && rank <= 3 ? PODIUM[rank - 1] : null;
  return (
    <Link
      href={`/u/${player.username}`}
      // --medal: el color del puesto, para el borde y el brillo al pasar el mouse.
      style={medal ? ({ "--medal": medal } as React.CSSProperties) : undefined}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-[16px] bg-surface p-3 transition duration-300 hover:-translate-y-0.5 hover:ring-2 ${
        medal ? "ring-1 ring-[var(--medal)]/35 hover:shadow-[0_14px_40px_-18px_var(--medal)] hover:ring-[var(--medal)]/70" : "hover:ring-line"
      }`}
    >
      {medal ? (
        // Un reflejo de luz que cruza la tarjeta al pasar el mouse.
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100 motion-reduce:hidden"
        />
      ) : null}
      {rank !== undefined ? (
        <span className="w-6 text-right font-display text-2xl font-black text-muted" style={medal ? { color: medal } : undefined}>
          {rank}
        </span>
      ) : null}
      <span className="relative shrink-0">
        <Avatar
          username={player.username}
          ownerId={player.id}
          avatarPath={player.avatarUrl}
          size={44}
          className="rounded-[14px] transition duration-300 group-hover:scale-105"
        />
        {medal ? (
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full text-[10px] font-black text-bg shadow"
            style={{ background: medal }}
          >
            ★
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 grow flex-col">
        <span className="flex flex-wrap items-center gap-2 font-semibold">
          @{player.username}
          {isTopReviewer(player.helpfulReceived) ? <TopReviewerBadge /> : null}
        </span>
        <span className="text-sm text-muted">{t("stats", { ratings: player.ratingsCount, helpful: player.helpfulReceived })}</span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 shrink-0 -translate-x-1 text-muted opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
