// Política de privacidad: qué datos guarda Hundo, para qué y cómo borrarlos.
// Google la exige para publicar "Continuar con Google", y es bueno tenerla igual.
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageTitle } from "@/components/motion/PageTitle";

const SECTIONS = ["collect", "use", "google", "services", "cookies", "public", "delete"] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy");
  return { title: t("title") };
}

export default function PrivacyPage() {
  const t = useTranslations("privacy");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pb-20 pt-6 sm:px-8 sm:pt-10">
      <header className="flex flex-col gap-5">
        <PageTitle text={t("title")} />
        <p className="text-lg leading-relaxed text-soft">{t("intro")}</p>
        <p className="text-sm text-muted">{t("updated")}</p>
      </header>
      <div className="flex flex-col gap-4">
        {SECTIONS.map((key) => (
          <section key={key} className="flex flex-col gap-2 rounded-[20px] bg-surface p-6">
            <h2 className="text-xl font-bold">{t(`${key}Title`)}</h2>
            <p className="leading-relaxed text-soft">{t(`${key}Body`)}</p>
          </section>
        ))}
      </div>
      <p className="text-soft">
        {t("settingsHint")}{" "}
        <Link href="/settings" className="font-semibold text-accent underline underline-offset-4">
          {t("settingsLink")}
        </Link>
      </p>
    </main>
  );
}
