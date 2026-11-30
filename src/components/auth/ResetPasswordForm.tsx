"use client";
// Formulario de la contraseña nueva (se llega desde el link del mail).
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { updatePassword, type AuthState } from "@/app/[locale]/(auth)/actions";
import { Link } from "@/i18n/navigation";
import { FormError, SubmitButton } from "./AuthFields";
import { PasswordField } from "./PasswordField";

/** Aviso de link vencido o ya usado, con un botón para pedir otro. */
export function ResetExpired() {
  const t = useTranslations("auth");
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-2 text-center">
      <p className="font-display text-2xl font-black uppercase">{t("resetExpiredTitle")}</p>
      <p className="text-soft">{t("resetExpiredBody")}</p>
      <Link href="/forgot-password" className="btn-pop flex h-12 w-full items-center justify-center rounded-xl bg-accent font-bold text-accent-ink">
        {t("resetExpiredCta")}
      </Link>
    </div>
  );
}

export function ResetPasswordForm({ locale }: { locale: string }) {
  const t = useTranslations("auth");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(updatePassword.bind(null, locale), {});

  if (state.error === "reset_expired") return <ResetExpired />;

  if (state.updated) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-2 text-center">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 14 }}
          className="flex size-16 items-center justify-center rounded-full bg-scale-great text-3xl font-black text-bg"
        >
          ✓
        </motion.span>
        <p className="text-soft">{t("resetDone")}</p>
        <Link href="/" className="btn-pop flex h-12 w-full items-center justify-center rounded-xl bg-accent font-bold text-accent-ink">
          {t("resetDoneCta")}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="stagger flex flex-col gap-4" noValidate>
      {state.error ? <FormError key={state.error + String(pending)}>{t(`errors.${state.error}`)}</FormError> : null}
      <PasswordField label={t("newPassword")} autoComplete="new-password" hint={t("passwordHint")} showStrength />
      <SubmitButton pending={pending} pendingLabel={t("resetPending")}>
        {t("resetCta")}
      </SubmitButton>
    </form>
  );
}
