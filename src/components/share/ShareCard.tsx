// Diseño de las imágenes para compartir (1200×630): las que aparecen cuando se
// pega un link de Hundo en WhatsApp, Discord o Twitter. Lo dibuja ImageResponse
// (next/og), que entiende un subconjunto de CSS: todo con flexbox y estilos en
// línea. Las imágenes externas (portadas de IGDB) se descargan al generarla.
type Props = {
  title: string;
  subtitle?: string;
  /** Portada (o avatar) a la izquierda; sin imagen, se muestra la inicial. */
  imageUrl?: string | null;
  initial?: string;
  /** Nota grande a la derecha, en el color de su categoría. */
  score?: number | null;
  scoreColor?: string;
  scoreLabel?: string;
  /** Datos chicos debajo del título ("22 juegos · 1313 h"). */
  stats?: string;
};

export const SHARE_SIZE = { width: 1200, height: 630 };

export function ShareCard({ title, subtitle, imageUrl, initial, score, scoreColor = "#eef1f8", scoreLabel, stats }: Props) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f1424", color: "#eef1f8", padding: 64, position: "relative" }}>
      {/* Brillo de color de fondo, como las manchas de luz de la portada del sitio. */}
      <div
        style={{
          position: "absolute",
          left: -200,
          top: -200,
          width: 700,
          height: 700,
          borderRadius: 700,
          background: "radial-gradient(circle, rgba(181,124,255,0.25), rgba(15,20,36,0) 70%)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 56, width: "100%" }}>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo entiende <img>.
          <img src={imageUrl} width={330} height={440} style={{ borderRadius: 24, objectFit: "cover", boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }} alt="" />
        ) : (
          <div
            style={{
              width: 330,
              height: 330,
              borderRadius: 48,
              background: "#ffc94a",
              color: "#0f1424",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 180,
              fontWeight: 900,
            }}
          >
            {(initial ?? title[0] ?? "?").toUpperCase()}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 18 }}>
          <div style={{ fontSize: title.length > 24 ? 64 : 84, fontWeight: 800, lineHeight: 1, letterSpacing: -2 }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 32, color: "#b9c0d4" }}>{subtitle}</div> : null}
          {stats ? <div style={{ fontSize: 30, color: "#9aa3bd" }}>{stats}</div> : null}
          {score !== undefined ? (
            <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 12 }}>
              <div style={{ fontSize: 150, fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{score ?? "—"}</div>
              {scoreLabel ? <div style={{ fontSize: 40, fontWeight: 700, color: scoreColor }}>{scoreLabel}</div> : null}
            </div>
          ) : null}
        </div>
      </div>
      {/* Marca abajo a la derecha: el logo "100" + "hundo". */}
      <div style={{ position: "absolute", right: 56, bottom: 44, display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "#ffc94a",
            color: "#0f1424",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            fontWeight: 900,
          }}
        >
          100
        </div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>hundo</div>
      </div>
    </div>
  );
}
