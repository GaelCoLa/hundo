"use client";
// Marco de la cabecera: queda fija arriba al bajar por la página y, apenas
// empezás a bajar, toma un fondo translúcido con desenfoque y una línea abajo
// (como un vidrio esmerilado). Arriba de todo es transparente, como antes.
import { useEffect, useState, type ReactNode } from "react";

export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className={`sticky top-0 z-30 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled ? "border-b border-line/60 bg-bg/75 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      {children}
    </div>
  );
}
