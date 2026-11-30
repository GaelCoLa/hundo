// Pantalla para entrar (/login). El marco (fondo, pestañas, tarjeta) está en el layout.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { LogInForm } from "@/components/auth/LogInForm";

export default async function LogInPage() {
  const t = await getTranslations("auth");
  const lang = await locale();
  return (
    <>
      <AuthHeading title={t("logInTitle")} subtitle={t("logInSubtitle")} />
      {/* Botón y formulario leen ?next= de la URL, por eso van dentro de <Suspense>. */}
      <Suspense>
        <GoogleButton locale={lang} />
        <LogInForm locale={lang} />
      </Suspense>
    </>
  );
}
