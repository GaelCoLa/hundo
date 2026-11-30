// /reset-password: se llega desde el link del mail, que abre una sesión de
// recuperación (vía /auth/confirm). Sin esa sesión (link vencido, ya usado o
// página abierta a mano) mostramos el aviso y un botón para pedir otro link.
// Una sesión común tampoco alcanza: tiene que venir del link (hasRecentRecovery).
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { ResetExpired, ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { hasRecoverySession } from "@/lib/auth";

async function Reset() {
  if (!(await hasRecoverySession())) return <ResetExpired />;
  return <ResetPasswordForm locale={await rootLocale()} />;
}

export default async function ResetPasswordPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("resetTitle")} subtitle={t("resetSubtitle")} />
      {/* La sesión es de cada visitante: se lee dentro de <Suspense>. */}
      <Suspense fallback={<div className="h-40" />}>
        <Reset />
      </Suspense>
    </>
  );
}
