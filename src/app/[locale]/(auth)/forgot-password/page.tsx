// /forgot-password: pedir un link para crear una contraseña nueva.
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("forgotTitle")} subtitle={t("forgotSubtitle")} />
      <ForgotPasswordForm locale={await locale()} />
    </>
  );
}
