// Utilidades para compartir: la URL pública del sitio (para links absolutos en
// las tarjetas de WhatsApp/Discord y en el sitemap) y títulos recortados.

/** URL pública del sitio. Si algún día hay dominio propio, se cambia con NEXT_PUBLIC_SITE_URL. */
export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://hundo-brown.vercel.app";
}

/** Recorta un título para que entre en una imagen: "Nombre muy larg…". */
export function truncateTitle(s: string, max: number): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1).trimEnd()}…`;
}
