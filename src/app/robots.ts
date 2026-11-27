// robots.txt: qué pueden recorrer los buscadores (Google, Bing). Las páginas
// privadas o personales no tienen sentido en los resultados de búsqueda.
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/share";

export default function robots(): MetadataRoute.Robots {
  const privatePaths = ["admin", "settings", "feed", "notifications"].flatMap((p) => [`/es/${p}`, `/en/${p}`]);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privatePaths }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
