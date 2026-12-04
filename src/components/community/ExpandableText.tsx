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

  // Medimos después de dibujar: si el texto recortado es más alto que lo que se ve, sobra.
  useEffect(() => {
    const el = ref.current;
    if (el) setOverflows(el.scrollHeight > el.clientHeight + 2);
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
