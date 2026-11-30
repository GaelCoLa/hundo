// /welcome: paso extra después de entrar con Google. Si la cuenta todavía tiene
// el usuario provisorio (player_xxxxxxxx), la persona elige el suyo; si ya lo
// tiene, la mandamos directo a donde iba.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { redirect } from "next/navigation";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { WelcomeForm } from "@/components/auth/WelcomeForm";
import { getCurrentUser } from "@/lib/auth";
import { isPlaceholderUsername, suggestUsername } from "@/lib/auth-helpers";
import { safeNextPath } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

async function Welcome({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const locale = await rootLocale();
  const next = safeNextPath((await searchParams).next);
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);
  if (!isPlaceholderUsername(user.username)) redirect(next === "/" ? `/${locale}` : `/${locale}${next}`);

  // Google manda el nombre en los metadatos de la cuenta (full_name o name).
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const meta = data.user?.user_metadata ?? {};
  const suggestion = suggestUsername(meta.full_name || meta.name);

  return <WelcomeForm locale={locale} suggestion={suggestion} next={next} />;
}

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const t = await getTranslations("auth");
  return (
    <>
      <AuthHeading title={t("welcomeTitle")} subtitle={t("welcomeSubtitle")} />
      {/* La sesión es de cada visitante: se lee dentro de <Suspense>. */}
      <Suspense fallback={<div className="h-40" />}>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </>
  );
}
