// Marco compartido de las pantallas de cuenta (entrar, registrarse, recuperar
// contraseña): fondo con manchas de luz, panel decorativo a la izquierda en
// pantallas grandes y la tarjeta con las pestañas a la derecha. Como el layout
// no se desmonta al pasar de /login a /signup, las pestañas pueden animarse.
import { Suspense, type ReactNode } from "react";
import { AuthDecor } from "@/components/auth/AuthDecor";
import { AuthTabs } from "@/components/auth/AuthTabs";
import { Logo } from "@/components/Logo";
import { PrivacyLink } from "@/components/auth/PrivacyLink";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative isolate mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-20 pt-4 sm:px-8 sm:pt-8 lg:grid-cols-[1fr_460px] lg:gap-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-0 size-[420px] animate-drift rounded-full bg-accent/12 blur-3xl motion-reduce:animate-none" />
        <div className="absolute bottom-0 right-0 size-[460px] animate-drift rounded-full bg-scale-masterpiece/18 blur-3xl [animation-delay:-7s] motion-reduce:animate-none" />
      </div>

      <Suspense fallback={<div className="hidden lg:block" />}>
        <AuthDecor />
      </Suspense>

      <section className="flex flex-col gap-6 rounded-[28px] border border-line/70 bg-surface/80 p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
        <div className="flex justify-center">
          <Logo />
        </div>
        {/* Lee la URL (pestaña activa y ?next=): dato de cada visita. */}
        <Suspense fallback={<div className="h-12 rounded-xl bg-bg" />}>
          <AuthTabs />
        </Suspense>
        {children}
        <PrivacyLink />
      </section>
    </main>
  );
}
