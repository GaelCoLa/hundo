// "Mi año en Hundo" (/u/<usuario>/year/<año>): el resumen del año de un jugador,
// al estilo de los resúmenes anuales de las apps de música.
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPublicYearItems } from "@/lib/explore";
import { computeYearStats, parseYear } from "@/lib/year-stats";
import { coverUrl } from "@/lib/igdb/map";
import { getScaleCategory } from "@/lib/scale";
import { Cover } from "@/components/games/Cover";
import { CountUp } from "@/components/motion/CountUp";
import { MonthBars } from "@/components/profile/MonthBars";
import { WordReveal } from "@/components/motion/WordReveal";

type Props = PageProps<"/[locale]/u/[username]/year/[year]">;

export default function YearPage({ params }: Props) {
  return (
    <main className="relative isolate mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <Suspense fallback={<div className="h-96 rounded-[28px] bg-surface" aria-busy="true" />}>
        <Year params={params} />
      </Suspense>
    </main>
  );
}

async function Year({ params }: { params: Props["params"] }) {
  const { username, year: yearParam } = await params;
  // "El año actual" depende de la fecha de cada visita.
  await connection();
  const year = parseYear(yearParam, new Date());
  if (year === null) notFound();
  const [data, t, ts] = await Promise.all([getPublicYearItems(username), getTranslations("year"), getTranslations("scale")]);
  if (!data) notFound();

  const stats = computeYearStats(data.items, year);
  const thisYear = new Date().getUTCFullYear();
  const monthFormat = new Intl.DateTimeFormat(t("monthLocale"), { month: "narrow", timeZone: "UTC" });
  const months = Array.from({ length: 12 }, (_, m) => monthFormat.format(new Date(Date.UTC(2020, m, 1))));
  const best = stats.best;
  const backdrop = best ? coverUrl(best.coverImageId, "t_cover_big") : null;

  return (
    <>
      {backdrop ? (
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[-140px] -z-10 h-[700px] w-screen -translate-x-1/2 overflow-hidden">
          <Image src={backdrop} alt="" fill sizes="100vw" className="animate-backdrop-in scale-125 object-cover opacity-35 blur-3xl saturate-150 motion-reduce:animate-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-bg/30 via-bg/60 to-bg" />
        </div>
      ) : null}

      <nav className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
        <Link href={`/u/${data.username}`} className="text-accent hover:underline">
          ← @{data.username}
        </Link>
        <span className="flex gap-4">
          {year > 1970 ? (
            <Link href={`/u/${data.username}/year/${year - 1}`} className="text-soft hover:text-ink">
              ← {year - 1}
            </Link>
          ) : null}
          {year < thisYear ? (
            <Link href={`/u/${data.username}/year/${year + 1}`} className="text-soft hover:text-ink">
              {year + 1} →
            </Link>
          ) : null}
        </span>
      </nav>

      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">{t("kicker", { username: data.username })}</p>
        <WordReveal text={t("title", { year })} className="font-display text-7xl font-black uppercase leading-[0.9] sm:text-8xl" />
      </header>

      {stats.count === 0 ? (
        <p className="rounded-[20px] bg-surface p-6 text-soft">{t("empty", { year })}</p>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-4">
            {[
              { label: t("games"), value: stats.count, decimals: 0 },
              { label: t("hours"), value: stats.hours, decimals: stats.hours % 1 === 0 ? 0 : 1 },
              { label: t("average"), value: stats.average ?? 0, decimals: 1 },
            ].map((s) => (
              <div key={s.label} className="flex flex-col rounded-[20px] bg-surface/70 p-5 backdrop-blur-xl">
                <dt className="order-2 text-sm text-muted">{s.label}</dt>
                <dd className="order-1 font-display text-5xl font-black leading-none sm:text-6xl">
                  <CountUp value={s.value} decimals={s.decimals} />
                </dd>
              </div>
            ))}
          </dl>
          {stats.undated > 0 ? (
            // Aclaración: sin fecha de finalización, un juego cuenta en el año en que se calificó.
            <p className="flex items-start gap-2 rounded-[16px] border border-line/70 bg-surface/50 px-4 py-3 text-sm text-soft backdrop-blur-xl">
              <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-black text-accent">
                i
              </span>
              {t("undatedNote", { count: stats.undated })}
            </p>
          ) : null}

          {best ? (
            <section aria-labelledby="goty" className="flex flex-col gap-4 rounded-[28px] bg-surface/70 p-6 backdrop-blur-xl sm:flex-row sm:items-center sm:gap-8 sm:p-8">
              <Link href={`/games/${best.slug}`} className="shrink-0">
                <Cover imageId={best.coverImageId} name={best.name} size="t_cover_big" className="w-36 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)]" />
              </Link>
              <div className="flex flex-col gap-2">
                <h2 id="goty" className="text-sm font-semibold uppercase tracking-widest text-muted">
                  {t("goty")}
                </h2>
                <Link href={`/games/${best.slug}`} className="font-display text-5xl font-black uppercase leading-[0.95] hover:text-accent">
                  {best.name}
                </Link>
                <span className="font-display text-6xl font-black leading-none" style={{ color: getScaleCategory(best.score).color }}>
                  {best.score} <span className="text-3xl">{ts(getScaleCategory(best.score).key)}</span>
                </span>
              </div>
            </section>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <section aria-labelledby="months" className="flex flex-col gap-4 rounded-[28px] bg-surface/70 p-6 backdrop-blur-xl">
              <h2 id="months" className="text-sm font-semibold uppercase tracking-widest text-muted">
                {t("byMonth")}
              </h2>
              <MonthBars counts={stats.byMonth} labels={months} />
            </section>
            <section aria-labelledby="top3" className="flex flex-col gap-4 rounded-[28px] bg-surface/70 p-6 backdrop-blur-xl">
              <h2 id="top3" className="text-sm font-semibold uppercase tracking-widest text-muted">
                {t("top3")}
              </h2>
              <ol className="flex flex-col gap-3">
                {stats.top3.map((g, i) => (
                  <li key={g.slug} className="flex items-center gap-3">
                    <span className="w-6 font-display text-3xl font-black text-muted">{i + 1}</span>
                    <Cover imageId={g.coverImageId} name={g.name} size="t_cover_small" className="w-10 shrink-0" />
                    <Link href={`/games/${g.slug}`} className="grow truncate font-semibold hover:underline">
                      {g.name}
                    </Link>
                    <span className="font-display text-3xl font-black" style={{ color: getScaleCategory(g.score).color }}>
                      {g.score}
                    </span>
                  </li>
                ))}
              </ol>
              {stats.topGenre ? (
                <p className="mt-2 text-sm text-soft">
                  {t("topGenre")} <strong className="text-ink">{stats.topGenre}</strong>
                </p>
              ) : null}
            </section>
          </div>
        </>
      )}
    </>
  );
}
