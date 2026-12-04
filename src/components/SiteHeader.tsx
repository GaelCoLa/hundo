// Cabecera del sitio. El logo, la navegación y el idioma son estáticos y se
// pre-generan; solo el botón de cuenta depende de la sesión y por eso carga
// aparte, dentro de <Suspense>, sin frenar el resto de la página.
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { locale } from "next/root-params";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logOut } from "@/app/[locale]/(auth)/actions";
import { Logo } from "./Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { SearchBox } from "./games/SearchBox";
import { AccountMenu } from "./AccountMenu";
import { Avatar } from "./Avatar";
import { NotificationBell } from "./NotificationBell";
import { HeaderShell } from "./HeaderShell";
import { NavLinks } from "./NavLinks";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  return (
    // La cabecera queda fija arriba al bajar (HeaderShell) y por delante de los fondos decorativos.
    <HeaderShell>
    <header className="relative isolate mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-4 py-4 sm:px-8">
      <Link href="/" aria-label={t("home")} className="rounded-xl">
        <Logo />
      </Link>
      <nav className="relative isolate order-last -ml-3 flex w-full gap-1 text-[15px] font-medium sm:order-none sm:w-auto sm:flex-1">
        {/* Lee la URL para marcar la sección actual: dato de cada visita. */}
        <Suspense
          fallback={
            <>
              <Link href="/games" className="px-3 py-1.5 text-soft">{t("games")}</Link>
              <Link href="/reviews" className="px-3 py-1.5 text-soft">{t("reviews")}</Link>
              <Link href="/players" className="px-3 py-1.5 text-soft">{t("players")}</Link>
            </>
          }
        >
          <NavLinks
            links={[
              { href: "/games", label: t("games") },
              { href: "/reviews", label: t("reviews") },
              { href: "/players", label: t("players") },
            ]}
          />
        </Suspense>
      </nav>
      <div className="ml-auto flex items-center gap-3 sm:ml-0">
        <div className="hidden md:block">
          <SearchBox variant="header" />
        </div>
        {/* Lee la URL actual: en páginas con partes variables (/games/[slug]) eso es dato de cada visita. */}
        <Suspense fallback={<div className="h-11 w-[88px] rounded-[10px] bg-surface" />}>
          <LocaleSwitcher />
        </Suspense>
        <Suspense fallback={<div className="h-11 w-24 rounded-[10px] bg-surface" />}>
          <AccountButton />
        </Suspense>
      </div>
    </header>
    </HeaderShell>
  );
}

async function AccountButton() {
  const [t, user, lang] = await Promise.all([getTranslations("nav"), getCurrentUser(), locale()]);

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex h-11 items-center rounded-[10px] bg-accent px-5 font-bold text-accent-ink btn-pop"
      >
        {t("signIn")}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
    <NotificationBell userId={user.id} />
    <AccountMenu
      label={t("accountMenu")}
      summary={
        <>
          <Avatar username={user.username} ownerId={user.id} avatarPath={user.avatarUrl} size={28} className="rounded-lg text-sm" />
          @{user.username}
        </>
      }
    >
      <Link href={`/u/${user.username}`} className="rounded-lg px-3 py-2.5 hover:bg-line">{t("myProfile")}</Link>
      <Link href="/feed" className="rounded-lg px-3 py-2.5 hover:bg-line">{t("feed")}</Link>
      <Link href="/settings" className="rounded-lg px-3 py-2.5 hover:bg-line">{t("settings")}</Link>
      {user.isAdmin ? <Link href="/admin" className="rounded-lg px-3 py-2.5 text-accent hover:bg-line">{t("admin")}</Link> : null}
      <form action={logOut.bind(null, lang)}>
        <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-line">
          {t("logOut")}
        </button>
      </form>
    </AccountMenu>
    </div>
  );
}
