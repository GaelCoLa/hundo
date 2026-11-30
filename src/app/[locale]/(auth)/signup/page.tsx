// Pantalla de registro (/signup). El marco (fondo, pestañas, tarjeta) está en el layout.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { SignUpForm } from "@/components/auth/SignUpForm";

export default async function SignUpPage() {
  const t = await getTranslations("auth");
  const lang = await locale();
  return (
    <>
      <AuthHeading title={t("signUpTitle")} subtitle={t("signUpSubtitle")} />
      {/* El botón de Google lee ?next= de la URL: va dentro de <Suspense>. */}
      <Suspense>
        <GoogleButton locale={lang} />
      </Suspense>
      <SignUpForm locale={lang} />
    </>
  );
}
