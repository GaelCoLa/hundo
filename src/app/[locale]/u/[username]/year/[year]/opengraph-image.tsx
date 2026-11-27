// Imagen al compartir "Mi año en Hundo": el juego del año y los números.
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { SHARE_SIZE, ShareCard, shareImageOptions } from "@/components/share/ShareCard";
import { getPublicYearItems } from "@/lib/explore";
import { computeYearStats } from "@/lib/year-stats";
import { coverUrl } from "@/lib/igdb/map";
import { getScaleCategory } from "@/lib/scale";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Hundo";

export default async function Image({ params }: { params: Promise<{ locale: string; username: string; year: string }> }) {
  const { locale, username, year } = await params;
  const [data, t] = await Promise.all([getPublicYearItems(username), getTranslations({ locale, namespace: "year" })]);
  const y = Number(year);
  if (!data || !Number.isInteger(y)) {
    return new ImageResponse(<ShareCard title="Hundo" initial="100" />, await shareImageOptions(["Hundo"], []));
  }
  const stats = computeYearStats(data.items, y);
  const title = t("title", { year: y });
  const statsText = t("shareStats", { count: stats.count, hours: Math.round(stats.hours) });
  return new ImageResponse(
    (
      <ShareCard
        title={title}
        subtitle={`@${data.username}`}
        imageUrl={stats.best ? coverUrl(stats.best.coverImageId, "t_cover_big") : null}
        initial={data.username[0]}
        stats={statsText}
        score={stats.best?.score}
        scoreColor={stats.best ? getScaleCategory(stats.best.score).color : undefined}
      />
    ),
    await shareImageOptions([title, stats.best?.score], [`@${data.username}`, statsText]),
  );
}
