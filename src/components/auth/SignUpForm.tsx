"use client";
// Formulario de registro. useActionState conecta el <form> con la Server Action
// y nos devuelve su resultado (error o "revisá tu email") y si está enviando.
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { motion } from "motion/react";
import { signUp, type AuthState } from "@/app/[locale]/(auth)/actions";
import { Link } from "@/i18n/navigation";
import { Field, FormError, Icon, SubmitButton } from "./AuthFields";
import { PasswordField } from "./PasswordField";

export function SignUpForm({ locale }: { locale: string }) {
  const t = useTranslations("auth");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUp.bind(null, locale), {});

  if (state.checkEmail) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-4 text-center">
        {/* Sobre que aparece con un "rebote" y una tilde verde. */}
        <motion.div
          initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
          className="relative flex size-20 items-center justify-center rounded-[24px] bg-accent text-accent-ink"
        >
          <Icon name="mail" className="size-9" />
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.35, type: "spring", stiffness: 400, damping: 14 }}
            className="absolute -bottom-2 -right-2 flex size-8 items-center justify-center rounded-full bg-scale-great text-lg font-black text-bg"
          >
            ✓
          </motion.span>
        </motion.div>
        <p className="font-display text-3xl font-black uppercase">{t("checkEmailTitle")}</p>
        <p className="text-soft">{t("checkEmailBody")}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="stagger flex flex-col gap-4" noValidate>
      {state.error ? <FormError key={state.error + String(pending)}>{t(`errors.${state.error}`)}</FormError> : null}
      <Field
        label={t("username")}
        hint={t("usernameHint")}
        icon="user"
        name="username"
        autoComplete="username"
        placeholder={t("usernamePlaceholder")}
        required
        minLength={3}
        maxLength={20}
      />
      <Field label={t("email")} icon="mail" name="email" type="email" autoComplete="email" placeholder={t("emailPlaceholder")} required />
      <PasswordField label={t("password")} autoComplete="new-password" hint={t("passwordHint")} showStrength />
      <SubmitButton pending={pending} pendingLabel={t("signUpPending")}>
        {t("signUpCta")}
      </SubmitButton>
      <p className="text-center text-sm text-muted">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">
          {t("logInCta")}
        </Link>
      </p>
    </form>
  );
}
