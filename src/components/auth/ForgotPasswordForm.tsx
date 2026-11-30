"use client";
// Formulario de "¿Olvidaste tu contraseña?": pide el mail y manda el link.
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { requestPasswordReset, type AuthState } from "@/app/[locale]/(auth)/actions";
import { Link } from "@/i18n/navigation";
import { Field, FormError, Icon, SubmitButton } from "./AuthFields";

export function ForgotPasswordForm({ locale }: { locale: string }) {
  const t = useTranslations("auth");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(requestPasswordReset.bind(null, locale), {});
  // ?expired=1: venimos de un link de recuperación vencido o ya usado.
  const expired = useSearchParams().get("expired") === "1";

  if (state.sent) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-2 text-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="flex size-16 items-center justify-center rounded-[20px] bg-accent text-accent-ink"
        >
          <Icon name="mail" className="size-8" />
        </motion.div>
        <p className="text-soft">{t("forgotSent")}</p>
        <Link href="/login" className="font-semibold text-accent hover:underline">
          {t("backToLogin")}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="stagger flex flex-col gap-4" noValidate>
      {expired && !state.error ? <FormError>{t("errors.reset_expired")}</FormError> : null}
      {state.error ? <FormError key={state.error + String(pending)}>{t(`errors.${state.error}`)}</FormError> : null}
      <Field label={t("email")} icon="mail" name="email" type="email" autoComplete="email" placeholder={t("emailPlaceholder")} required autoFocus />
      <SubmitButton pending={pending} pendingLabel={t("forgotPending")}>
        {t("forgotCta")}
      </SubmitButton>
      <p className="text-center text-sm">
        <Link href="/login" className="font-semibold text-accent hover:underline">
          {t("backToLogin")}
        </Link>
      </p>
    </form>
  );
}
