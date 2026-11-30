// Pantalla para entrar (/login). El marco (fondo, pestañas, tarjeta) está en el layout.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { LogInForm } from "@/components/auth/LogInForm";

export default async function LogInPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("logInTitle")} subtitle={t("logInSubtitle")} />
      {/* El formulario lee ?next= de la URL, por eso va dentro de <Suspense>. */}
      <Suspense>
        <LogInForm locale={await locale()} />
      </Suspense>
    </>
  );
}
