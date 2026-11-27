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

/**
 * Descarga de Google Fonts SOLO las letras de `text` en la fuente pedida, para
 * que las imágenes para compartir usen las tipografías de Hundo. (Es el método
 * que recomienda Vercel para ImageResponse.) Si falla, devuelve null y la
 * imagen se dibuja con la fuente por defecto.
 */
export async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!src) return null;
    const res = await fetch(src[1]!);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}
