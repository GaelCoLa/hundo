// Lógica pura del inicio de sesión (sin base ni React), fácil de probar.
import { safeNextPath } from "@/lib/safe-next";

/**
 * Usuario provisorio que la base asigna cuando una cuenta se crea sin nombre
 * de usuario (por ejemplo, al entrar con Google): "player_" + 8 hexadecimales.
 */
export function isPlaceholderUsername(u: string): boolean {
  return /^player_[0-9a-f]{8}$/.test(u);
}

/**
 * Qué tan fuerte es una contraseña, de 0 a 4 (para la barrita de colores del
 * registro). Menos de 8 caracteres es 0; después suma 1 por cada cosa: 12 o más
 * caracteres, mayúsculas y minúsculas, algún número, algún símbolo.
 */
export function passwordStrength(p: string): 0 | 1 | 2 | 3 | 4 {
  if (p.length < 8) return 0;
  let score = 0;
  if (p.length >= 12) score += 1;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score += 1;
  if (/\d/.test(p)) score += 1;
  if (/[^A-Za-z0-9]/.test(p)) score += 1;
  return Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
}

/**
 * A dónde vuelve Google después de iniciar sesión: a /auth/confirm (que crea la
 * sesión) y de ahí a /welcome, que pide elegir usuario si hace falta y después
 * lleva al destino original. El destino pasa por safeNextPath: nunca afuera.
 */
export function oauthRedirectTo(origin: string, locale: string, next: unknown): string {
  const welcome = `/${locale}/welcome?next=${encodeURIComponent(safeNextPath(next))}`;
  return `${origin}/auth/confirm?next=${encodeURIComponent(welcome)}`;
}

/**
 * Sugerencia de usuario a partir del nombre que manda Google ("José Pérez" →
 * "jose_perez"): sin tildes, en minúsculas, espacios como "_", solo a-z 0-9 _,
 * hasta 20 caracteres. Si no queda algo válido (menos de 3), devuelve "".
 */
export function suggestUsername(name: unknown): string {
  if (typeof name !== "string") return "";
  const value = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .slice(0, 20)
    .replace(/^_+|_+$/g, "");
  return value.length >= 3 ? value : "";
}

/** Cuánto dura el permiso para cambiar la contraseña después de abrir el link. */
const RECOVERY_WINDOW_SECONDS = 60 * 60;

/**
 * ¿La sesión se abrió con el link de recuperación hace menos de una hora?
 * Supabase anota en el token ("amr") cómo se inició cada sesión. Sin este
 * chequeo, cualquiera con una sesión abierta (una PC compartida, por ejemplo)
 * podría cambiar la contraseña sin saber la actual.
 */
export function hasRecentRecovery(amr: unknown, nowSeconds: number): boolean {
  if (!Array.isArray(amr)) return false;
  return amr.some(
    (entry) =>
      entry?.method === "recovery" && typeof entry.timestamp === "number" && nowSeconds - entry.timestamp <= RECOVERY_WINDOW_SECONDS,
  );
}

/**
 * A dónde mandar a alguien cuyo link (confirmación, recuperación o vuelta de
 * Google) falló o venció, según a dónde iba. Conserva el idioma si lo sabe.
 */
export function confirmFailurePath(next: string, type: string | null): string {
  const lang = /^\/(es|en)(\/|\?|$)/.exec(next)?.[1];
  const prefix = lang ? `/${lang}` : "";
  if (type === "recovery" || /\/reset-password(\?|$)/.test(next)) return `${prefix}/forgot-password?expired=1`;
  if (/\/welcome(\?|$)/.test(next)) return `${prefix}/login?oauth_error=1`;
  return `${prefix}/login?confirm_error=1`;
}
