// Íconos grandes para instalar la app (192 y 512 px), con el mismo dibujo que
// el ícono de la pestaña. Cualquier otro tamaño: 404.
import { ImageResponse } from "next/og";
import { BrandIcon } from "@/lib/brand-icon";

const SIZES = new Set([192, 512]);

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  // Sin esquinas redondeadas: el sistema operativo recorta el ícono a su forma.
  return new ImageResponse(<BrandIcon size={size} rounded={false} />, { width: size, height: size });
}
