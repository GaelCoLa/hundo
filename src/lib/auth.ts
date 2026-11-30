// "Capa de acceso a datos" de la sesión: el único lugar que responde
// "¿quién está conectado?". Así la lógica no queda repartida por toda la página.
// React `cache` evita repetir la consulta si varios componentes la piden en el mismo render.
import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasRecentRecovery } from "@/lib/auth-helpers";

export type CurrentUser = {
  id: string;
  email: string;
  username: string;
  isAdmin: boolean;
  /** Cuenta suspendida por moderación: puede leer, no participar. */
  isSuspended: boolean;
  /** Ruta del avatar en Storage (o null). */
  avatarUrl: string | null;
};

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // La sesión es de cada visitante y su validez depende de la hora actual
  // (el token vence). connection() le dice a Next que esto se calcula en cada
  // pedido y nunca se pre-genera al compilar.
  await connection();
  const supabase = await createClient();
  // getClaims() verifica la firma del token; no confiamos en datos sin verificar.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, is_admin, is_suspended, avatar_url")
    .eq("id", claims.sub)
    .single();
  if (!profile) return null;

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    username: profile.username,
    isAdmin: profile.is_admin,
    isSuspended: profile.is_suspended,
    avatarUrl: profile.avatar_url,
  };
});

/**
 * ¿Esta sesión se abrió con el link de "recuperar contraseña" hace menos de una
 * hora? Es lo que habilita a cambiar la contraseña sin saber la actual.
 */
export async function hasRecoverySession(): Promise<boolean> {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return hasRecentRecovery(data?.claims?.amr, Math.floor(Date.now() / 1000));
}
