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
