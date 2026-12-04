"use client";
// Ventana emergente para las "rutas interceptadas" (carpeta @modal): al tocar un
// link (la campana, "seguidores"), Next muestra la página adentro de esta
// ventana sin salir de donde estabas. La dirección cambia igual, así que el
// botón "atrás" del navegador la cierra, y si alguien abre ese link directo ve
// la página completa.
//
// Usamos <dialog> del navegador: atrapa el foco del teclado adentro, cierra con
// Escape y pone el resto de la página "inerte" para los lectores de pantalla.
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type Props = {
  children: ReactNode;
  /** Título para lectores de pantalla (y visible arriba de la ventana). */
  title: string;
  /** "panel": baja desde la cabecera, a la derecha (notificaciones). "center": en el medio. */
  variant?: "panel" | "center";
};

export function Modal({ children, title, variant = "center" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const t = useTranslations("common");

  // Next no desmonta la ventana al cerrarla: la guarda oculta (para volver
  // rápido) y la vuelve a mostrar al reabrirla. Por eso, cada vez que se muestra,
  // la abrimos de cero como "modal", y cada vez que se oculta, la cerramos de
  // verdad y devolvemos el foco al link que la abrió.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.matches(":modal")) {
      if (dialog.open) dialog.close();
      dialog.showModal();
    }
    // Mientras está abierta, la página de atrás no se desplaza.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      if (dialog.open) dialog.close();
      opener?.focus();
    };
  }, []);

  const close = () => router.back();

  const box =
    variant === "panel"
      ? "sm:ml-auto sm:mr-[max(1rem,calc((100vw-72rem)/2+1rem))] sm:mt-20 sm:w-[420px] animate-panel-in"
      : "sm:m-auto sm:w-[520px] animate-modal-in";

  return (
    <dialog
      ref={ref}
      aria-label={title}
      // Escape: en vez de cerrar solo el <dialog>, volvemos atrás (cierra y actualiza la URL).
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      // Clic en el fondo oscuro (fuera de la caja): cerrar.
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className={`mx-0 mb-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-hidden rounded-t-[28px] border border-line/70 bg-surface p-0 text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)] backdrop:bg-black/55 backdrop:backdrop-blur-sm motion-reduce:animate-none sm:max-h-[80dvh] sm:rounded-[28px] ${box}`}
    >
      <div className="flex max-h-[inherit] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line/70 px-5 py-4">
          <h2 className="font-display text-3xl font-black uppercase leading-none">{title}</h2>
          <button
            type="button"
            onClick={close}
            aria-label={t("close")}
            className="btn-pop btn-pop-ghost flex size-9 items-center justify-center rounded-full border border-line text-soft hover:text-ink"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain p-4">{children}</div>
      </div>
    </dialog>
  );
}
