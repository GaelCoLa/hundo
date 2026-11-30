"use client";
// Pestañas "Iniciar sesión / Registrarse". Son links comunes (funcionan sin
// JavaScript) a /login y /signup, conservando ?next=. El fondo de la pestaña
// activa se desliza de una a otra con Motion: el mismo "layoutId" en las dos
// hace que Motion anime el cambio de lugar, aunque sean páginas distintas
// (las pestañas viven en el layout, que no se desmonta al cambiar de página).
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { href: "/login", key: "tabLogIn" },
  { href: "/signup", key: "tabSignUp" },
] as const;

export function AuthTabs() {
  const t = useTranslations("auth");
  const pathname = usePathname();
  const next = useSearchParams().get("next");
  // En recuperar contraseña o elegir usuario no hay pestañas.
  if (!TABS.some((tab) => tab.href === pathname)) return null;

  return (
    <nav aria-label={t("tabsLabel")} className="grid grid-cols-2 rounded-xl bg-bg p-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={next ? `${tab.href}?next=${encodeURIComponent(next)}` : tab.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-bold transition-colors ${active ? "text-accent-ink" : "text-soft hover:text-ink"}`}
          >
            {active ? (
              <motion.span
                layoutId="auth-tab"
                className="absolute inset-0 rounded-lg bg-accent"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative">{t(tab.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
