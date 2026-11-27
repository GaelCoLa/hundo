// Imagen al compartir la portada del sitio.
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { SHARE_SIZE, ShareCard, shareImageOptions } from "@/components/share/ShareCard";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Hundo";

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return new ImageResponse(<ShareCard title={t("title")} subtitle={t("subtitle")} initial="100" />, await shareImageOptions([t("title")], [t("subtitle")]));
}
