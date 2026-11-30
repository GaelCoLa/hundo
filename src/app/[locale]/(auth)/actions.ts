"use server";
// Server Actions: funciones que corren en el servidor y se llaman desde un <form>.
// Las claves y la sesión nunca pasan por el navegador. Devuelven un código de error
// (p. ej. "username_taken") y el formulario lo traduce al idioma del visitante.
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { validateUsername } from "@/lib/username";
import { isUsernameTaken } from "@/lib/username-db";
import { safeNextPath } from "@/lib/safe-next";
import { oauthRedirectTo } from "@/lib/auth-helpers";
import { hasRecoverySession } from "@/lib/auth";
import { routing, type Locale } from "@/i18n/routing";

export type AuthErrorCode =
  | "too_short"
  | "too_long"
  | "invalid_chars"
  | "username_taken"
  | "invalid_email"
  | "password_too_short"
  | "invalid_credentials"
  | "email_not_confirmed"
  | "resend_too_soon"
  | "reset_expired"
  | "same_password"
  | "unknown";

export type AuthState = { error?: AuthErrorCode; checkEmail?: boolean; resent?: boolean; sent?: boolean; updated?: boolean };

const MIN_PASSWORD = 8;

function safeLocale(value: string): Locale {
  return (routing.locales as readonly string[]).includes(value) ? (value as Locale) : routing.defaultLocale;
}


export async function signUp(localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = safeLocale(localeArg);
  const username = validateUsername(String(formData.get("username") ?? ""));
  if (!username.ok) return { error: username.error };

  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "invalid_email" };

  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: "password_too_short" };

  const supabase = await createClient();

  // Chequeo previo para dar un mensaje claro. La base de datos igual lo garantiza
  // con su índice único (por si dos personas eligen el mismo nombre a la vez).
  if (await isUsernameTaken(supabase, username.value)) return { error: "username_taken" };

  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username: username.value, locale },
      emailRedirectTo: `${origin}/auth/confirm?next=/${locale}`,
    },
  });

  if (error) {
    // Si el índice único rechazó el usuario, Supabase devuelve un error genérico de base de datos.
    if (error.message.toLowerCase().includes("database error")) return { error: "username_taken" };
    if (error.code === "weak_password") return { error: "password_too_short" };
    if (error.code === "email_address_invalid") return { error: "invalid_email" };
    console.error("signUp failed", error.code, error.message);
    return { error: "unknown" };
  }
  return { checkEmail: true };
}

export async function logIn(localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = safeLocale(localeArg);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });

  if (error) {
    if (error.code === "email_not_confirmed") return { error: "email_not_confirmed" };
    if (error.code === "invalid_credentials") return { error: "invalid_credentials" };
    console.error("logIn failed", error.code, error.message);
    return { error: "unknown" };
  }
  const next = safeNextPath(formData.get("next"));
  redirect(next === "/" ? `/${locale}` : `/${locale}${next}`);
}

/**
 * Reenvía el email de confirmación. Sirve cuando el primero cayó en Spam o venció:
 * sin esto, la persona no podía volver a registrarse porque su usuario ya existe.
 * Supabase limita la frecuencia de reenvíos; ese caso se avisa como "resend_too_soon".
 */
export async function resendConfirmation(localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = safeLocale(localeArg);
  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "invalid_email" };

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/confirm?next=/${locale}` },
  });

  if (error) {
    if (error.status === 429 || error.code === "over_email_send_rate_limit") return { error: "resend_too_soon" };
    console.error("resend failed", error.code, error.message);
    return { error: "unknown" };
  }
  // Por privacidad respondemos igual exista o no la cuenta.
  return { resent: true };
}

/**
 * "Continuar con Google": le pedimos a Supabase la dirección de Google para
 * autorizar y mandamos al visitante ahí. Al volver, pasa por /auth/confirm
 * (que crea la sesión) y después por /welcome (para elegir usuario si es nuevo).
 */
export async function signInWithGoogle(localeArg: string, formData: FormData): Promise<void> {
  const locale = safeLocale(localeArg);
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: oauthRedirectTo(origin, locale, formData.get("next")) },
  });
  if (error || !data.url) {
    console.error("google sign-in failed", error?.code, error?.message);
    redirect(`/${locale}/login?oauth_error=1`);
  }
  redirect(data.url);
}

/**
 * Quien entra con Google por primera vez tiene un usuario provisorio
 * (player_xxxxxxxx). Acá elige el suyo, con las mismas reglas del registro.
 */
export async function chooseUsername(localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = safeLocale(localeArg);
  const username = validateUsername(String(formData.get("username") ?? ""));
  if (!username.ok) return { error: username.error };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect(`/${locale}/login`);

  if (await isUsernameTaken(supabase, username.value)) return { error: "username_taken" };

  // RLS: cada uno solo puede modificar su propia fila de profiles.
  const { error } = await supabase.from("profiles").update({ username: username.value }).eq("id", userId);
  if (error) {
    // 23505 = el índice único rechazó el nombre (alguien lo eligió recién).
    if (error.code === "23505") return { error: "username_taken" };
    console.error("chooseUsername failed", error.code, error.message);
    return { error: "unknown" };
  }
  const next = safeNextPath(formData.get("next"));
  redirect(next === "/" ? `/${locale}` : `/${locale}${next}`);
}

/**
 * "¿Olvidaste tu contraseña?": Supabase manda un mail con un link que abre una
 * sesión de recuperación y lleva a /reset-password.
 */
export async function requestPasswordReset(localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  const locale = safeLocale(localeArg);
  const email = String(formData.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "invalid_email" };

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(`/${locale}/reset-password`)}`,
  });
  if (error) console.error("reset request failed", error.code, error.message);
  // Siempre la misma respuesta, exista o no la cuenta: así nadie averigua qué
  // mails están registrados. Ni el "esperá un minuto" (429): Supabase solo lo
  // devuelve si la cuenta existe y ya pidió un mail hace poco.
  return { sent: true };
}

/**
 * Guarda la contraseña nueva. Solo con una sesión abierta por el link del mail
 * hace menos de una hora: una sesión común no alcanza (ver hasRecentRecovery).
 */
export async function updatePassword(_localeArg: string, _prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!(await hasRecoverySession())) return { error: "reset_expired" };
  const supabase = await createClient();

  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return { error: "password_too_short" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "weak_password") return { error: "password_too_short" };
    if (error.code === "same_password") return { error: "same_password" };
    if (error.code === "session_expired" || error.code === "session_not_found") return { error: "reset_expired" };
    console.error("updatePassword failed", error.code, error.message);
    return { error: "unknown" };
  }
  return { updated: true };
}

export async function logOut(localeArg: string): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${safeLocale(localeArg)}`);
}
