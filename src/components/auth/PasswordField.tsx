"use client";
// Campo de contraseña con "ojito" para mostrarla u ocultarla y, en el registro,
// una barra de 4 tramos que indica qué tan fuerte es (solo una ayuda visual:
// el mínimo real son 8 caracteres).
import { useState } from "react";
import { useTranslations } from "next-intl";
import { passwordStrength } from "@/lib/auth-helpers";
import { Icon, inputBox } from "./AuthFields";

// Colores de la escala de Hundo, de débil a fuerte.
const STRENGTH_COLORS = ["#e5484d", "#f2884b", "#f5c451", "#9bd35a", "#46c27a"];

type Props = {
  label: string;
  name?: string;
  autoComplete: string;
  hint?: string;
  /** Muestra la barra de fortaleza (registro y contraseña nueva). */
  showStrength?: boolean;
  /** Algo a la derecha del título (por ejemplo, "¿Olvidaste tu contraseña?"). */
  aside?: React.ReactNode;
};

export function PasswordField({ label, name = "password", autoComplete, hint, showStrength = false, aside }: Props) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const strength = passwordStrength(value);

  return (
    <div className="flex flex-col gap-1.5 text-sm font-semibold text-soft">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`field-${name}`}>{label}</label>
        {aside}
      </div>
      <span className={inputBox}>
        <Icon name="lock" />
        <input
          id={`field-${name}`}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={8}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-full grow bg-transparent text-[15px] font-normal text-ink outline-none placeholder:text-muted/60"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t("hidePassword") : t("showPassword")}
          aria-pressed={visible}
          className="rounded-md p-1 text-muted transition hover:text-ink"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible ? null : <path d="M4 4l16 16" />}
          </svg>
        </button>
      </span>
      {showStrength && value.length > 0 ? (
        <div className="flex flex-col gap-1">
          <div aria-hidden="true" className="flex h-1.5 gap-1">
            {[1, 2, 3, 4].map((step) => (
              <span key={step} className="grow overflow-hidden rounded-full bg-line">
                <span
                  className="block h-full origin-left rounded-full transition-transform duration-300"
                  style={{ background: STRENGTH_COLORS[strength], transform: `scaleX(${strength >= step || (strength === 0 && step === 1) ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>
          <span className="text-xs font-normal text-muted" aria-live="polite">
            {t(`strength.${strength}`)}
          </span>
        </div>
      ) : hint ? (
        <span className="text-xs font-normal text-muted">{hint}</span>
      ) : null}
    </div>
  );
}
