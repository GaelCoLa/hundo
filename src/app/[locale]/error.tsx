"use client";
// Página de error con el diseño de Hundo. Si algo falla al dibujar una página
// (por ejemplo, la base no responde), en vez de la pantalla genérica de Next
// se ve esto, con un botón para reintentar. Los "error boundaries" de React
// tienen que ser componentes de cliente.
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations("errorPage");
  useEffect(() => {
    // Queda registrado en la consola del navegador (y en los logs, si los hay).
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6 px-4 py-20 sm:px-8">
      <p className="font-display text-8xl font-black leading-none text-scale-mediocre">!</p>
      <h1 className="font-display text-5xl font-black uppercase leading-[0.9]">{t("title")}</h1>
      <p className="text-lg text-soft">{t("body")}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className="btn-pop h-12 rounded-xl bg-accent px-6 font-bold text-accent-ink">
          {t("retry")}
        </button>
        <Link href="/" className="btn-pop btn-pop-ghost flex h-12 items-center rounded-xl border-2 border-line px-6 font-semibold">
          {t("home")}
        </Link>
      </div>
    </main>
  );
}
