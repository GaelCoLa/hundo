"use client";
// Formulario de /welcome: quien entró con Google por primera vez elige su usuario.
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { chooseUsername, type AuthState } from "@/app/[locale]/(auth)/actions";
import { Field, FormError, SubmitButton } from "./AuthFields";

export function WelcomeForm({ locale, suggestion, next }: { locale: string; suggestion: string; next: string }) {
  const t = useTranslations("auth");
  const [state, formAction, pending] = useActionState<AuthState, FormData>(chooseUsername.bind(null, locale), {});

  return (
    <form action={formAction} className="stagger flex flex-col gap-4" noValidate>
      {state.error ? <FormError key={state.error + String(pending)}>{t(`errors.${state.error}`)}</FormError> : null}
      <input type="hidden" name="next" value={next} />
      <Field
        label={t("username")}
        hint={t("usernameHint")}
        icon="user"
        name="username"
        autoComplete="username"
        placeholder={t("usernamePlaceholder")}
        defaultValue={suggestion}
        required
        minLength={3}
        maxLength={20}
        autoFocus
      />
      <SubmitButton pending={pending} pendingLabel={t("welcomePending")}>
        {t("welcomeCta")}
      </SubmitButton>
    </form>
  );
}
