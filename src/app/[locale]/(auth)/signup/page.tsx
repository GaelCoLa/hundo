// Pantalla de registro (/signup). El marco (fondo, pestañas, tarjeta) está en el layout.
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SignUpForm } from "@/components/auth/SignUpForm";

export default async function SignUpPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("signUpTitle")} subtitle={t("signUpSubtitle")} />
      <SignUpForm locale={await locale()} />
    </>
  );
}
