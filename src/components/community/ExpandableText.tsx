"use client";
// Texto largo de una reseña: se muestran unas líneas y un botón "Leer más"
// lo despliega. Si el texto entra completo, el botón no aparece.
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

export function ExpandableText({ text, className = "" }: { text: string; className?: string }) {
  const t = useTranslations("community");
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // ¿El texto recortado es más alto que lo que se ve? Lo volvemos a medir cada
  // vez que cambia de tamaño: al abrir los spoilers (antes medía 0), al cambiar
  // el ancho de la ventana o cuando termina de cargar la fuente.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div className="flex flex-col items-start gap-1.5">
      <p ref={ref} className={`whitespace-pre-line leading-relaxed text-[#d3d8e6] ${open ? "" : "line-clamp-6"} ${className}`}>
        {text}
      </p>
      {overflows || open ? (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="text-sm font-semibold text-accent hover:underline">
          {open ? t("readLess") : t("readMore")}
        </button>
      ) : null}
    </div>
  );
}
