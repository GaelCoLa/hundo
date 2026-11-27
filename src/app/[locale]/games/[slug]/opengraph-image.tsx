// Imagen al compartir la ficha de un juego: portada, nombre, año y nota de la
// comunidad (o "Sin nota todavía"). Lee la copia del juego guardada en Hundo.
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { SHARE_SIZE, ShareCard, shareImageOptions } from "@/components/share/ShareCard";
import { getPublicGame } from "@/lib/explore";
import { coverUrl } from "@/lib/igdb/map";
import { getScaleCategory } from "@/lib/scale";
import { truncateTitle } from "@/lib/share";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Hundo";

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const [game, t, ts] = await Promise.all([
    getPublicGame(slug),
    getTranslations({ locale, namespace: "share" }),
    getTranslations({ locale, namespace: "scale" }),
  ]);
  if (!game) return new ImageResponse(<ShareCard title="Hundo" subtitle={t("notFound")} initial="100" />, size);

  const category = game.communityScore !== null ? getScaleCategory(game.communityScore) : null;
  const title = truncateTitle(game.name, 48);
  const label = category ? ts(category.key) : t("noScore");
  return new ImageResponse(
    (
      <ShareCard
        title={title}
        subtitle={[game.releaseYear, game.genres[0]].filter(Boolean).join(" · ")}
        imageUrl={coverUrl(game.coverImageId, "t_cover_big")}
        score={game.communityScore}
        scoreColor={category?.color}
        scoreLabel={label}
        stats={t("ratings", { count: game.ratingsCount })}
      />
    ),
    await shareImageOptions(
      [title, game.communityScore, category ? label : null],
      [[game.releaseYear, game.genres[0]].filter(Boolean).join(" · "), t("ratings", { count: game.ratingsCount }), category ? null : label],
    ),
  );
}
