// "Quiero jugar" en el perfil: portadas de los juegos pendientes, los más
// recientes primero. En el perfil se muestran hasta 12 y un link a la lista
// completa; en /u/<usuario>/backlog, todos.
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Cover } from "@/components/games/Cover";
import { TiltCard } from "@/components/motion/TiltCard";
import { StaggerItem, StaggerList } from "@/components/motion/Stagger";

export type BacklogEntry = { slug: string; name: string; coverImageId: string | null };

type Props = { username: string; items: BacklogEntry[]; total: number; full?: boolean };

export async function Backlog({ username, items, total, full = false }: Props) {
  const t = await getTranslations("backlog");
  if (!full && items.length === 0) return null;
  return (
    <section aria-labelledby="backlog" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="backlog" className="font-display text-4xl font-black uppercase">
          {t("title")} <span className="text-2xl text-muted">({total})</span>
        </h2>
        {!full && total > items.length ? (
          <Link href={`/u/${username}/backlog`} className="font-semibold text-accent underline underline-offset-4">
            {t("seeAll")}
          </Link>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="text-soft">{t("empty")}</p>
      ) : (
        <StaggerList className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {items.map((g) => (
            <StaggerItem key={g.slug} className="flex flex-col gap-2">
              <Link href={`/games/${g.slug}`} className="group block rounded-xl">
                <TiltCard>
                  <Cover imageId={g.coverImageId} name={g.name} size="t_cover_big" className="transition-shadow duration-300 group-hover:ring-2 group-hover:ring-accent" />
                </TiltCard>
              </Link>
              <span className="line-clamp-2 text-sm font-semibold leading-tight">{g.name}</span>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </section>
  );
}
