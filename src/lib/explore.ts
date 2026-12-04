// Consultas públicas de Explorar (rankings, géneros, puesto en el género).
// "use cache" + cacheLife("minutes"): la base se consulta como mucho cada pocos
// minutos por cada combinación de parámetros, aunque entren miles de visitas.
// Si algo falla devuelven una lista vacía (la página muestra su estado vacío).
import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/public-db";
import { GAME_COLUMNS, MIN_VALID_VOTES, gameRowFromDb, type GameRecord, type GameRow } from "@/lib/games";

const LIMIT = 20;

/** Mejor puntuados (solo juegos con nota: 10 o más votos válidos), opcionalmente de un género y/o una década. */
export async function getTopRated(genre: string | null, decade: number | null = null): Promise<GameRow[]> {
  "use cache";
  cacheLife("minutes");
  let q = createPublicClient().from("games").select(GAME_COLUMNS).gte("valid_ratings_count", MIN_VALID_VOTES).not("community_score", "is", null);
  if (genre) q = q.contains("genres", [genre]);
  if (decade !== null) q = q.gte("release_year", decade).lte("release_year", decade + 9);
  const { data, error } = await q
    .order("community_score", { ascending: false })
    .order("valid_ratings_count", { ascending: false })
    .limit(LIMIT)
    .returns<GameRecord[]>();
  if (error) console.error("getTopRated failed", error.code, error.message);
  return (data ?? []).map(gameRowFromDb);
}

/** Juegos con más reseñas escritas. */
export async function getMostReviewed(): Promise<GameRow[]> {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await createPublicClient()
    .from("games")
    .select(GAME_COLUMNS)
    .gt("reviews_count", 0)
    .order("reviews_count", { ascending: false })
    .order("community_score", { ascending: false, nullsFirst: false })
    .limit(LIMIT)
    .returns<GameRecord[]>();
  if (error) console.error("getMostReviewed failed", error.code, error.message);
  return (data ?? []).map(gameRowFromDb);
}

/** Géneros con al menos un juego con nota (función SQL list_genres). */
export async function getGenres(): Promise<{ genre: string; games: number }[]> {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await createPublicClient().rpc("list_genres");
  if (error) console.error("getGenres failed", error.code, error.message);
  return (data ?? []) as { genre: string; games: number }[];
}

/** Puesto del juego en su primer género, o null si no tiene nota o géneros. */
export async function getGenreRank(gameId: number): Promise<{ genre: string; position: number; total: number } | null> {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await createPublicClient().rpc("genre_rank", { p_game_id: gameId });
  if (error) console.error("getGenreRank failed", error.code, error.message);
  const row = (data as { genre: string; position: number; total: number }[] | null)?.[0];
  return row ?? null;
}

/** Destacados de la portada: los más calificados en los últimos 30 días (función featured_games). */
export async function getFeatured(): Promise<GameRow[]> {
  "use cache";
  cacheLife("minutes");
  const { data, error } = await createPublicClient().rpc("featured_games", { p_limit: 6 });
  if (error) console.error("getFeatured failed", error.code, error.message);
  return ((data ?? []) as GameRecord[]).map(gameRowFromDb);
}

/** Un juego ya guardado en Hundo, por slug (para títulos e imágenes al compartir; no llama a IGDB). */
export async function getPublicGame(slug: string): Promise<GameRow | null> {
  "use cache";
  cacheLife("hours");
  const { data, error } = await createPublicClient().from("games").select(GAME_COLUMNS).eq("slug", slug).maybeSingle<GameRecord>();
  if (error) console.error("getPublicGame failed", error.code, error.message);
  return data ? gameRowFromDb(data) : null;
}

/** Datos públicos de un perfil para su tarjeta para compartir: juegos calificados y horas. */
export async function getPublicProfileCard(
  username: string,
): Promise<{ id: string; username: string; displayName: string | null; avatarUrl: string | null; count: number; hours: number } | null> {
  "use cache";
  cacheLife("hours");
  const supabase = createPublicClient();
  const { data: p } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .eq("username", username.toLowerCase())
    .maybeSingle();
  if (!p) return null;
  const { data: rows } = await supabase.from("ratings").select("hours_played").eq("user_id", p.id);
  const hours = (rows ?? []).reduce((sum, r) => sum + (r.hours_played === null ? 0 : Number(r.hours_played)), 0);
  return { id: p.id, username: p.username, displayName: p.display_name, avatarUrl: p.avatar_url, count: rows?.length ?? 0, hours: Math.round(hours) };
}

/** Calificaciones públicas de un jugador con los datos que usa "Mi año en Hundo". */
export async function getPublicYearItems(username: string): Promise<{ id: string; username: string; items: import("@/lib/year-stats").YearItem[] } | null> {
  "use cache";
  cacheLife("minutes");
  const supabase = createPublicClient();
  const { data: p } = await supabase.from("profiles").select("id, username").eq("username", username.toLowerCase()).maybeSingle();
  if (!p) return null;
  const { data } = await supabase
    .from("ratings")
    .select("score, hours_played, finished_on, created_at, games(name, slug, cover_image_id, genres)")
    .eq("user_id", p.id)
    .returns<{ score: number; hours_played: number | string | null; finished_on: string | null; created_at: string; games: { name: string; slug: string; cover_image_id: string | null; genres: string[] | null } | null }[]>();
  const items = (data ?? [])
    .filter((r) => r.games)
    .map((r) => ({
      score: r.score,
      hoursPlayed: r.hours_played === null ? null : Number(r.hours_played),
      finishedOn: r.finished_on,
      createdAt: r.created_at,
      name: r.games!.name,
      slug: r.games!.slug,
      coverImageId: r.games!.cover_image_id,
      genres: r.games!.genres ?? [],
    }));
  return { id: p.id, username: p.username, items };
}
