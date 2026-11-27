// Compatibilidad con otro jugador: el porcentaje (en el color de la escala) y
// los juegos en los que más difieren. Solo se muestra con 3+ juegos en común.
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getScaleCategory } from "@/lib/scale";

export type CompatRow = { percent: number; shared: number; game_slug: string; game_name: string; my_score: number; their_score: number; diff: number };

export async function Compatibility({ rows, username }: { rows: CompatRow[]; username: string }) {
  if (rows.length === 0) return null;
  const t = await getTranslations("compat");
  const { percent, shared } = rows[0]!;
  const color = getScaleCategory(Math.max(1, percent)).color;
  // Con notas idénticas no hay desacuerdos que mostrar.
  const disagreements = rows.filter((r) => r.diff > 0);
  return (
    <section aria-labelledby="compat" className="flex flex-col gap-5 rounded-[28px] bg-surface p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-7">
      <div className="flex flex-col">
        <h2 id="compat" className="text-sm font-semibold text-muted">
          {t("title", { username })}
        </h2>
        <span className="font-display text-7xl font-black leading-none" style={{ color }}>
          {percent}%
        </span>
        <span className="text-sm text-soft">{t("shared", { count: shared })}</span>
      </div>
      {disagreements.length > 0 ? (
      <div className="flex grow flex-col gap-2">
        <h3 className="text-sm font-semibold text-muted">{t("disagree")}</h3>
        <ul className="flex flex-col gap-1.5">
          {disagreements.map((r) => (
            <li key={r.game_slug} className="flex items-center justify-between gap-3 text-sm">
              <Link href={`/games/${r.game_slug}`} className="truncate font-semibold hover:underline">
                {r.game_name}
              </Link>
              <span className="shrink-0 tabular-nums text-soft">
                {t("scores", { mine: r.my_score, theirs: r.their_score })}
              </span>
            </li>
          ))}
        </ul>
      </div>
      ) : null}
    </section>
  );
}
