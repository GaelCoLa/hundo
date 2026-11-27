// manifest.webmanifest: lo que permite "instalar" Hundo en el celular (Agregar
// a pantalla de inicio): nombre, colores e íconos. Se abre como una app, sin la
// barra del navegador.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hundo",
    short_name: "Hundo",
    description: "Every game you beat deserves a score. Rate games from 1 to 100.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f1424",
    theme_color: "#0f1424",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
