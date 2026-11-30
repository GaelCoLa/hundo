"use client";
// Formulario para entrar. useActionState conecta el <form> con la Server Action
// y nos da su resultado (error) y si está enviando (para el spinner).
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { logIn, resendConfirmation, type AuthState } from "@/app/[locale]/(auth)/actions";
import { Link } from "@/i18n/navigation";
import { Field, FormError, SubmitButton } from "./AuthFields";
import { PasswordField } from "./PasswordField";

export function LogInForm({ locale }: { locale: string }) {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const [state, formAction, pending] = useActionState<AuthState, FormData>(logIn.bind(null, locale), {});
  // El mismo formulario tiene un segundo botón que reenvía la confirmación
  // usando el email que la persona ya escribió (atributo formAction).
  const [resendState, resendAction, resending] = useActionState<AuthState, FormData>(resendConfirmation.bind(null, locale), {});

  // ?next=/settings → después de entrar, volvemos a esa página.
  const next = searchParams.get("next") ?? "/";
  const confirmFailed = searchParams.get("confirm_error") === "1";
  const oauthFailed = searchParams.get("oauth_error") === "1";
  const offerResend = confirmFailed || state.error === "email_not_confirmed";

  return (
    <form action={formAction} className="stagger flex flex-col gap-4" noValidate>
      {confirmFailed && !state.error ? <FormError>{t("errors.confirm_failed")}</FormError> : null}
      {oauthFailed && !state.error ? <FormError>{t("errors.oauth_failed")}</FormError> : null}
      {state.error ? <FormError key={state.error + String(pending)}>{t(`errors.${state.error}`)}</FormError> : null}
      <input type="hidden" name="next" value={next} />
      <Field label={t("email")} icon="mail" name="email" type="email" autoComplete="email" placeholder={t("emailPlaceholder")} required />
      <PasswordField
        label={t("password")}
        autoComplete="current-password"
        aside={
          <Link href="/forgot-password" className="text-xs font-semibold text-accent hover:underline">
            {t("forgotLink")}
          </Link>
        }
      />
      <SubmitButton pending={pending} pendingLabel={t("logInPending")}>
        {t("logInCta")}
      </SubmitButton>

      {offerResend ? (
        <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
          <button
            type="submit"
            formAction={resendAction}
            disabled={resending}
            className="btn-pop btn-pop-ghost h-11 rounded-xl border-2 border-line font-semibold disabled:opacity-60"
          >
            {t("resendCta")}
          </button>
          <p role="status" className="text-sm text-muted">
            {resendState.resent ? t("resendDone") : resendState.error ? t(`errors.${resendState.error}`) : t("resendHint")}
          </p>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted">
        {t("noAccount")}{" "}
        <Link href={next === "/" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-accent hover:underline">
          {t("signUpCta")}
        </Link>
      </p>
    </form>
  );
}
