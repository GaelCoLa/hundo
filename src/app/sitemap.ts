// sitemap.xml: la lista de páginas que les damos a los buscadores para que
// encuentren Hundo. Incluye las páginas principales y los juegos calificados,
// en los dos idiomas. Se regenera como mucho una vez por hora.
import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/public-db";
import { siteUrl } from "@/lib/share";

async function ratedGameSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  "use cache";
  cacheLife("hours");
  const { data } = await createPublicClient()
    .from("games")
    .select("slug, updated_at")
    .gt("ratings_count", 0)
    .order("ratings_count", { ascending: false })
    .limit(500);
  return data ?? [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = ["", "/games", "/reviews", "/players", "/how-scores-work", "/privacy"];
  const games = await ratedGameSlugs();
  return ["es", "en"].flatMap((lang) => [
    ...pages.map((p) => ({ url: `${base}/${lang}${p}` })),
    ...games.map((g) => ({ url: `${base}/${lang}/games/${g.slug}`, lastModified: new Date(g.updated_at) })),
  ]);
}
