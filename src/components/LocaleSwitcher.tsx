"use client";
// Cambia de idioma manteniendo la página actual: /en/settings ↔ /es/settings.
//
// Son <a> comunes (carga completa de la página) y no <Link>: el idioma es parte
// del layout raíz (<html lang>), y con una navegación "suave" Next guardaba la
// página del idioma anterior oculta en memoria, donde sus links se recalculaban
// mal (/en/en/...) y podían llevar a un 404.
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  // Ruta sin el idioma: "/settings" (en la portada, "/").
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="flex rounded-[10px] bg-surface p-1 text-sm font-semibold">
      {routing.locales.map((l) => (
        <a
          key={l}
          href={`/${l}${pathname === "/" ? "" : pathname}`}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={`rounded-lg px-2.5 py-1.5 uppercase ${l === current ? "bg-line text-ink" : "text-muted hover:text-ink"}`}
        >
          {l}
        </a>
      ))}
    </nav>
  );
}
