"use client";
// Botón "Quiero jugar": anota el juego como pendiente (o lo saca de la lista).
// Igual que "Útil": useOptimistic cambia el botón al instante.
import { useOptimistic, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleBacklog } from "@/app/[locale]/community-actions";

export function BacklogButton({ gameId, inBacklog }: { gameId: number; inBacklog: boolean }) {
  const t = useTranslations("backlog");
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useOptimistic(inBacklog);
  // Si el servidor lo rechaza (por ejemplo, ya hay 500 juegos en la lista), avisamos.
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex flex-col gap-1">
    <button
      type="button"
      disabled={pending}
      aria-pressed={saved}
      onClick={() =>
        startTransition(async () => {
          setSaved(!saved);
          const res = await toggleBacklog(gameId, !saved);
          setFailed(!res.ok);
        })
      }
      className={`btn-pop btn-pop-ghost inline-flex h-11 items-center gap-2 self-start rounded-xl border-2 px-4 font-semibold disabled:opacity-70 ${
        saved ? "border-accent bg-accent/15 text-accent" : "border-line text-soft hover:text-ink"
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
        <path d="M6 3h12v18l-6-4-6 4Z" />
      </svg>
      {saved ? t("inList") : t("add")}
    </button>
    {failed ? <p role="alert" className="text-sm text-scale-mediocre">{t("failed")}</p> : null}
    </div>
  );
}
