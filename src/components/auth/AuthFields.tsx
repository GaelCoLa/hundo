// Piezas visuales compartidas por los formularios de cuenta (entrar, registrarse,
// recuperar contraseña, elegir usuario): campos con ícono, mensaje de error
// que entra con una sacudida, y botón principal con spinner mientras envía.
import type { InputHTMLAttributes, ReactNode } from "react";

export type FieldIcon = "mail" | "lock" | "user";

/** Íconos de línea (SVG propio, sin librerías), del color del texto. */
export function Icon({ name, className = "size-[18px]" }: { name: FieldIcon; className?: string }) {
  const paths: Record<FieldIcon, ReactNode> = {
    mail: <path d="M3 6h18v12H3zM3 7l9 6 9-6" />,
    lock: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
      </>
    ),
  };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

/** Clases del recuadro del campo: al enfocarlo, borde y anillo amarillos. */
export const inputBox =
  "flex h-12 items-center gap-2.5 rounded-xl border border-line bg-bg px-3.5 text-muted transition focus-within:border-accent focus-within:text-accent focus-within:ring-4 focus-within:ring-accent/15";

export function Field({
  label,
  hint,
  icon,
  ...input
}: { label: string; hint?: string; icon: FieldIcon } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-soft">
      {label}
      <span className={inputBox}>
        <Icon name={icon} />
        <input {...input} className="h-full grow bg-transparent text-[15px] font-normal text-ink outline-none placeholder:text-muted/60" />
      </span>
      {hint ? <span className="text-xs font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    // animate-shake: una sacudida corta al aparecer, para que el error se note.
    <p role="alert" className="animate-shake rounded-xl border border-scale-mediocre/50 bg-scale-mediocre/10 px-3.5 py-2.5 text-sm text-ink motion-reduce:animate-none">
      {children}
    </p>
  );
}

export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-xl border border-scale-great/50 bg-scale-great/10 px-3.5 py-2.5 text-sm text-ink">
      {children}
    </p>
  );
}

export function SubmitButton({ pending, pendingLabel, children }: { pending: boolean; pendingLabel?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="btn-pop flex h-12 items-center justify-center gap-2.5 rounded-xl bg-accent px-6 font-bold text-accent-ink disabled:opacity-70"
    >
      {pending ? (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-accent-ink/30 border-t-accent-ink" />
      ) : null}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
