// Imagen al compartir un perfil: foto (o inicial), @usuario y sus números.
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { SHARE_SIZE, ShareCard, shareImageOptions } from "@/components/share/ShareCard";
import { getPublicProfileCard } from "@/lib/explore";
import { avatarPublicUrl } from "@/lib/profile-input";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Hundo";

export default async function Image({ params }: { params: Promise<{ locale: string; username: string }> }) {
  const { locale, username } = await params;
  const [profile, t] = await Promise.all([getPublicProfileCard(username), getTranslations({ locale, namespace: "share" })]);
  if (!profile) return new ImageResponse(<ShareCard title="Hundo" subtitle={t("notFound")} initial="100" />, size);
  const avatar = avatarPublicUrl(profile.avatarUrl, profile.id, process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  return new ImageResponse(
    (
      <ShareCard
        title={`@${profile.username}`}
        subtitle={profile.displayName ?? undefined}
        imageUrl={avatar}
        initial={profile.username[0]}
        stats={t("profileStats", { count: profile.count, hours: profile.hours })}
      />
    ),
    await shareImageOptions([`@${profile.username}`, profile.username[0]], [profile.displayName, t("profileStats", { count: profile.count, hours: profile.hours })]),
  );
}
