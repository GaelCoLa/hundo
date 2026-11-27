"use client";
// Botón Seguir / Siguiendo. Igual que "Útil": useOptimistic cambia el botón y el
// contador de seguidores al instante y el servidor confirma después.
import { useOptimistic, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleFollow } from "@/app/[locale]/community-actions";
import { Link } from "@/i18n/navigation";

type Props = { followeeId: string; following: boolean; followers: number; /** Página con la lista de seguidores. */ followersHref: string };

export function FollowButton({ followeeId, following, followers, followersHref }: Props) {
  const t = useTranslations("community");
  const [pending, startTransition] = useTransition();
  // Si el servidor rechaza la acción, el botón vuelve solo (useOptimistic) y avisamos.
  const [failed, setFailed] = useState(false);
  const [state, setOptimistic] = useOptimistic({ following, followers }, (s, next: boolean) => ({
    following: next,
    followers: s.followers + (next ? 1 : -1),
  }));

  return (
    <div className="flex items-center gap-4">
      <Link href={followersHref} className="text-sm text-soft hover:text-ink hover:underline">
        <strong className="font-display text-2xl font-black text-ink">{state.followers}</strong> {t("followers", { count: state.followers })}
      </Link>
      <button
        type="button"
        disabled={pending}
        aria-pressed={state.following}
        onClick={() =>
          startTransition(async () => {
            setOptimistic(!state.following);
            const res = await toggleFollow(followeeId, !state.following);
            setFailed(!res.ok);
          })
        }
        className={`btn-pop h-10 rounded-xl px-5 font-bold disabled:opacity-70 ${
          state.following ? "btn-pop-ghost border-2 border-line text-soft" : "bg-accent text-accent-ink"
        }`}
      >
        {state.following ? t("following") : t("follow")}
      </button>
      {failed ? <span role="alert" className="text-xs text-scale-mediocre">{t("failed")}</span> : null}
    </div>
  );
}
